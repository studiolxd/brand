import SwiftUI

/// Los textos del fichaje (el espacio `clockWidget` del catálogo de React). Todo es cromo: el título, los dos botones,
/// los encabezados de la tabla de tramos y cómo se nombran los días en los que no se ficha. La **duración** también,
/// porque «2 h 14 min» se escribe distinto en cada idioma: es una función. Por defecto, `.es`.
public struct ClockWidgetMessages: Sendable {
    public var title: String
    public var clockIn: String
    public var clockOut: String
    public var pending: String
    public var elapsed: String
    /// Lo que ocupa el sitio de la cifra cuando hoy no hay ningún tramo («No has fichado aún»).
    public var notStarted: String
    public var entries: String
    public var `in`: String
    public var out: String
    public var duration: String
    public var running: String
    public var total: String
    public var nonWorking: String
    public var vacation: String
    public var absence: String
    public var durationValue: @Sendable (_ hours: Int, _ minutes: Int) -> String

    public init(
        title: String, clockIn: String, clockOut: String, pending: String, elapsed: String,
        notStarted: String = ClockWidgetMessages.notStartedEs, entries: String, in: String, out: String, duration: String, running: String, total: String, nonWorking: String,
        vacation: String, absence: String, durationValue: @escaping @Sendable (_ hours: Int, _ minutes: Int) -> String
    ) {
        self.title = title
        self.clockIn = clockIn
        self.clockOut = clockOut
        self.pending = pending
        self.elapsed = elapsed
        self.notStarted = notStarted
        self.entries = entries
        self.in = `in`
        self.out = out
        self.duration = duration
        self.running = running
        self.total = total
        self.nonWorking = nonWorking
        self.vacation = vacation
        self.absence = absence
        self.durationValue = durationValue
    }

    /// El castellano de `notStarted`, su valor por defecto: un catálogo escrito antes de que existiera la clave sigue
    /// compilando y la dice en castellano, como el respaldo de React.
    public static let notStartedEs = "No has fichado aún"

    /// El castellano de respaldo, el mismo que `messages/es/clockWidget.ts`.
    public static let es = ClockWidgetMessages(
        title: "Fichaje", clockIn: "Fichar entrada", clockOut: "Fichar salida", pending: "Fichando…",
        elapsed: "Trabajado hoy", notStarted: notStartedEs, entries: "Fichajes de hoy", in: "Entrada", out: "Salida", duration: "Duración",
        running: "en curso", total: "Total", nonWorking: "Día no laborable", vacation: "Día de vacaciones",
        absence: "Día de ausencia",
        durationValue: { hours, minutes in
            hours == 0 ? "\(minutes) min" : minutes == 0 ? "\(hours) h" : "\(hours) h \(minutes) min"
        }
    )

    /// El rótulo de un día en el que no se ficha; `nil` en `working`.
    func dayState(_ state: ClockWidgetDayState) -> String? {
        switch state {
        case .working: nil
        case .nonWorking: nonWorking
        case .vacation: vacation
        case .absence: absence
        }
    }
}

/// El fichaje del día (`ClockWidget` de React): en qué estado está, cuánto se lleva trabajado y los tramos ya fichados.
///
/// ```swift
/// BrandClockWidget(entries: today, date: "Jueves, 19 de septiembre",
///                  onClockIn: canClockIn ? { clockIn() } : nil,
///                  onClockOut: canClockOut ? { clockOut() } : nil,
///                  pending: isSaving) {
///     BrandButton("Ver mis fichajes", variant: .text) { openHistory() }
/// }
/// ```
///
/// **No ficha, ni sabe de permisos, ni de husos.** Recibe los tramos y llama a `onClockIn`/`onClockOut`; la app decide
/// qué pasa después y le vuelve a pasar los tramos. Tampoco decide si hoy se trabaja: eso llega en `dayState`.
///
/// - El reloj corre solo mientras haya un tramo abierto —un tic por segundo, con `TimelineView`— y se para al
///   cerrarlo. `now` lo congela (pruebas y capturas). La cifra cambia sin animación, así que «Reducir movimiento» no
///   tiene nada que quitar.
/// - Con el turno abierto y `onClockOut`, el botón es «Fichar salida» (`outline` destructivo); cerrado y con
///   `onClockIn`, «Fichar entrada» (`primary`). Sin el cierre, el botón no se pinta. Con `primaryAction`, el botón es
///   el de la app, en cualquier `dayState`, y no se pinta ninguno de los de fichar.
/// - Lo que está en curso se cuenta con las tres piezas del widget: la línea del punto (`statusLabel`, qué pasa ahora;
///   una etiqueta corta, sin horas), la cifra (cuánto lleva) y la tabla (desde cuándo). Con algún tramo, la cifra y la
///   tabla salen en cualquier `dayState`: una interrupción de la desconexión en un día no laborable se cuenta igual.
/// - La tabla de tramos y el aviso de error son parte del widget: pintan con los tokens `table.*` (talla `sm`) y
///   `alert.*` (tono `error`), como el `Table` y el `Alert` de React que el widget compone.
/// - VoiceOver: el título es un encabezado del nivel `headingLevel`; la cifra se lee con su etiqueta y no se anuncia a
///   cada tic (el `role="timer"` de la web); cada tramo es una sola lectura; el error se anuncia al aparecer.
public struct BrandClockWidget<Footer: View>: View {
    private let entries: [ClockEntry]
    private let date: String?
    private let dayState: ClockWidgetDayState
    private let onClockIn: (() -> Void)?
    private let onClockOut: (() -> Void)?
    private let pending: Bool
    private let disabled: Bool
    private let error: String?
    private let now: Date?
    private let locale: Locale
    private let timeZone: TimeZone?
    private let headingLevel: HeadingLevel
    private let showEntries: Bool
    private let elapsedLabelHidden: Bool
    private let blockActions: Bool
    private let messages: ClockWidgetMessages
    private let titleLabel: String?
    private let clockInLabel: String?
    private let clockOutLabel: String?
    private let pendingLabel: String?
    private let elapsedLabel: String?
    private let notStartedLabel: String?
    private let dayStateLabel: String?
    private let statusLabel: String?
    private let statusTone: ClockWidgetStatusTone?
    private let primaryAction: ClockWidgetPrimaryAction?
    private let formatDuration: ((Int, Int) -> String)?
    private let footer: Footer?

    /// El tamaño del título con el tipo dinámico: de él sale su aire inferior (`text.heading-space-after`, en em).
    @ScaledMetric(relativeTo: .title) private var headingPoints: CGFloat = 0

    private typealias T = BrandClockWidgetTokens

    /// - Parameters:
    ///   - entries: los tramos del día, en orden. El que no tenga `end` es el turno abierto.
    ///   - date: el día, **ya escrito** («Jueves, 19 de septiembre»): el widget no formatea fechas.
    ///   - dayState: el estado del día. Por defecto `working`, el único en el que se ficha.
    ///   - onClockIn: se llama al pulsar «Fichar entrada». Sin él, el botón no se pinta.
    ///   - onClockOut: se llama al pulsar «Fichar salida». Sin él, el botón no se pinta.
    ///   - pending: la acción está en vuelo: el botón se deshabilita y cambia de texto.
    ///   - disabled: deshabilita el botón sin que la acción esté en vuelo (sin permiso, fuera de horario…).
    ///   - error: lo que falló al fichar, como aviso de error.
    ///   - now: el instante contra el que se mide el turno abierto. Sin él, el reloj corre solo; pasarlo lo congela.
    ///   - locale: el idioma de la hora de cada tramo. Por defecto `es_ES`.
    ///   - timeZone: el huso de la hora de cada tramo. Sin él, el del dispositivo.
    ///   - headingLevel: el nivel del título. Por defecto `h2`.
    ///   - showEntries: enseña la tabla de tramos del día. Por defecto `true`.
    ///   - elapsedLabelHidden: no pinta la etiqueta de la cifra («Trabajado hoy»); VoiceOver la sigue leyendo como su
    ///     etiqueta. Por defecto `false`.
    ///   - blockActions: el botón de fichar a todo el ancho del widget. Por defecto `false`.
    ///   - messages: los textos del widget (el catálogo). Por defecto `.es`.
    ///   - titleLabel, clockInLabel, clockOutLabel, pendingLabel, elapsedLabel, notStartedLabel: anulan el texto de
    ///     `messages`.
    ///   - dayStateLabel: anula el rótulo del estado del día (y lo pinta también en `working`).
    ///   - statusLabel: lo que pasa ahora, en la línea del punto («En pausa», «Interrupción de la desconexión»). Es una
    ///     **etiqueta corta, sin punto, sin horas**: la cifra dice cuánto lleva y la tabla desde cuándo. Sale en
    ///     cualquier `dayState` y gana a `dayStateLabel`.
    ///   - statusTone: el tono del punto. Sin él, `active` con un tramo abierto y `neutral` sin él.
    ///   - primaryAction: la acción principal, en el sitio y con el estilo del botón de fichar, en cualquier `dayState`.
    ///     Con ella no se pintan «Fichar entrada» ni «Fichar salida».
    ///   - formatDuration: cómo se escribe una duración; sin ella, `messages.durationValue`.
    ///   - footer: el pie del widget (el enlace al histórico de fichajes, por ejemplo).
    public init(
        entries: [ClockEntry],
        date: String? = nil,
        dayState: ClockWidgetDayState = .working,
        onClockIn: (() -> Void)? = nil,
        onClockOut: (() -> Void)? = nil,
        pending: Bool = false,
        disabled: Bool = false,
        error: String? = nil,
        now: Date? = nil,
        locale: Locale = Locale(identifier: "es_ES"),
        timeZone: TimeZone? = nil,
        headingLevel: HeadingLevel = .h2,
        showEntries: Bool = true,
        elapsedLabelHidden: Bool = false,
        blockActions: Bool = false,
        messages: ClockWidgetMessages = .es,
        titleLabel: String? = nil,
        clockInLabel: String? = nil,
        clockOutLabel: String? = nil,
        pendingLabel: String? = nil,
        elapsedLabel: String? = nil,
        notStartedLabel: String? = nil,
        dayStateLabel: String? = nil,
        statusLabel: String? = nil,
        statusTone: ClockWidgetStatusTone? = nil,
        primaryAction: ClockWidgetPrimaryAction? = nil,
        formatDuration: ((Int, Int) -> String)? = nil,
        @ViewBuilder footer: () -> Footer
    ) {
        self.entries = entries
        self.date = date
        self.dayState = dayState
        self.onClockIn = onClockIn
        self.onClockOut = onClockOut
        self.pending = pending
        self.disabled = disabled
        self.error = error
        self.now = now
        self.locale = locale
        self.timeZone = timeZone
        self.headingLevel = headingLevel
        self.showEntries = showEntries
        self.elapsedLabelHidden = elapsedLabelHidden
        self.blockActions = blockActions
        self.messages = messages
        self.titleLabel = titleLabel
        self.clockInLabel = clockInLabel
        self.clockOutLabel = clockOutLabel
        self.pendingLabel = pendingLabel
        self.elapsedLabel = elapsedLabel
        self.notStartedLabel = notStartedLabel
        self.dayStateLabel = dayStateLabel
        self.statusLabel = statusLabel
        self.statusTone = statusTone
        self.primaryAction = primaryAction
        self.formatDuration = formatDuration
        self.footer = Footer.self == EmptyView.self ? nil : footer()
        _headingPoints = ScaledMetric(wrappedValue: headingLevel.points, relativeTo: .title)
    }

    private var running: Bool { ClockDuration.isRunning(entries) }

    public var body: some View {
        // Un tic por segundo, y solo mientras el turno esté abierto y nadie haya congelado el reloj.
        if running && now == nil {
            TimelineView(.periodic(from: .now, by: 1)) { context in
                content(at: context.date)
            }
        } else {
            content(at: now ?? Date())
        }
    }

    private func duration(_ minutes: Int) -> String {
        let (h, m) = ClockDuration.split(minutes)
        return formatDuration?(h, m) ?? messages.durationValue(h, m)
    }

    private var layout: ClockWidgetLayout {
        ClockWidgetLayout(entries: entries, dayState: dayState, messages: messages, dayStateLabel: dayStateLabel,
                          statusLabel: statusLabel, statusTone: statusTone, hasPrimaryAction: primaryAction != nil,
                          hasClockIn: onClockIn != nil, hasClockOut: onClockOut != nil)
    }

    /// El botón es uno: la acción principal de la app, si la hay, y si no, fichar entrada o salida según el turno.
    @ViewBuilder private func actionButton(_ action: ClockWidgetLayout.Action) -> some View {
        switch action {
        case .primary:
            if let primaryAction {
                BrandButton(variant: primaryAction.destructive ? .outline : .primary, destructive: primaryAction.destructive,
                            block: blockActions, action: primaryAction.action) {
                    Text(verbatim: pending ? pendingLabel ?? messages.pending : primaryAction.label)
                }
                .disabled(pending || disabled)
            }
        case .clockOut:
            if let onClockOut {
                BrandButton(variant: .outline, destructive: true, block: blockActions, action: onClockOut) {
                    Text(verbatim: pending ? pendingLabel ?? messages.pending : clockOutLabel ?? messages.clockOut)
                }
                .disabled(pending || disabled)
            }
        case .clockIn:
            if let onClockIn {
                BrandButton(variant: .primary, block: blockActions, action: onClockIn) {
                    Text(verbatim: pending ? pendingLabel ?? messages.pending : clockInLabel ?? messages.clockIn)
                }
                .disabled(pending || disabled)
            }
        case .none:
            EmptyView()
        }
    }

    private func content(at instant: Date) -> some View {
        let total = ClockDuration.clockedMinutes(entries, now: instant)
        let layout = self.layout
        let status = layout.status
        return VStack(alignment: .leading, spacing: T.gap) {
            VStack(alignment: .leading, spacing: T.headerGap) {
                // El título lleva su aire inferior (`text.heading-space-after`, 0,5 em) salvo si es lo último de la
                // cabecera, como el margen del `<h2>` en la web.
                BrandHeading(verbatim: titleLabel ?? messages.title, level: headingLevel)
                    .padding(.bottom, date != nil || status != nil ? BrandTextTokens.headingSpaceAfter * headingPoints : 0)
                if let date {
                    Text(verbatim: date)
                        .brandLinedFont(size: T.dateFontSize, weight: BrandTextTokens.fontWeight, lineHeight: BrandTextTokens.lineHeight)
                        .foregroundStyle(T.dateColor)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let status {
                    ClockWidgetStatus(text: status, open: layout.statusActive)
                }
            }

            if let error { ClockWidgetErrorNotice(message: error) }

            // La cifra y la tabla salen en `working` y en cualquier día con algún tramo (una interrupción de la
            // desconexión en un día no laborable se cuenta igual que una jornada).
            if layout.showsClock {
                // Sin ningún tramo hoy no hay cifra: «0 min» se leería como un dato. Con algún tramo, aunque sume 0, sí.
                if entries.isEmpty {
                    ClockWidgetNotStarted(text: notStartedLabel ?? messages.notStarted)
                } else {
                    ClockWidgetElapsed(value: duration(total), label: elapsedLabel ?? messages.elapsed,
                                       labelHidden: elapsedLabelHidden)
                }

                actionButton(layout.action)

                if showEntries && !entries.isEmpty {
                    ClockWidgetEntriesTable(
                        entries: entries, instant: instant, messages: messages,
                        formatter: ClockDuration.timeFormatter(locale: locale, timeZone: timeZone),
                        duration: duration, total: duration(total)
                    )
                }
            } else {
                actionButton(layout.action)
            }

            if let footer {
                footer.padding(.top, T.footerMarginBlockStart)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
    }
}

extension BrandClockWidget where Footer == EmptyView {
    /// El widget sin pie.
    public init(
        entries: [ClockEntry],
        date: String? = nil,
        dayState: ClockWidgetDayState = .working,
        onClockIn: (() -> Void)? = nil,
        onClockOut: (() -> Void)? = nil,
        pending: Bool = false,
        disabled: Bool = false,
        error: String? = nil,
        now: Date? = nil,
        locale: Locale = Locale(identifier: "es_ES"),
        timeZone: TimeZone? = nil,
        headingLevel: HeadingLevel = .h2,
        showEntries: Bool = true,
        elapsedLabelHidden: Bool = false,
        blockActions: Bool = false,
        messages: ClockWidgetMessages = .es,
        titleLabel: String? = nil,
        clockInLabel: String? = nil,
        clockOutLabel: String? = nil,
        pendingLabel: String? = nil,
        elapsedLabel: String? = nil,
        notStartedLabel: String? = nil,
        dayStateLabel: String? = nil,
        statusLabel: String? = nil,
        statusTone: ClockWidgetStatusTone? = nil,
        primaryAction: ClockWidgetPrimaryAction? = nil,
        formatDuration: ((Int, Int) -> String)? = nil
    ) {
        self.init(entries: entries, date: date, dayState: dayState, onClockIn: onClockIn, onClockOut: onClockOut,
                  pending: pending, disabled: disabled, error: error, now: now, locale: locale, timeZone: timeZone,
                  headingLevel: headingLevel, showEntries: showEntries, elapsedLabelHidden: elapsedLabelHidden,
                  blockActions: blockActions, messages: messages, titleLabel: titleLabel, clockInLabel: clockInLabel,
                  clockOutLabel: clockOutLabel, pendingLabel: pendingLabel, elapsedLabel: elapsedLabel,
                  notStartedLabel: notStartedLabel, dayStateLabel: dayStateLabel, statusLabel: statusLabel,
                  statusTone: statusTone, primaryAction: primaryAction, formatDuration: formatDuration) { EmptyView() }
    }
}

// MARK: - Partes

/// La línea del punto: lo que pasa ahora (`statusLabel`) o el estado del día. El punto no es la única señal —el texto dice
/// lo mismo—, así que se oculta.
private struct ClockWidgetStatus: View {
    let text: String
    let open: Bool
    @ScaledMetric(relativeTo: .body) private var dot: CGFloat = BrandClockWidgetTokens.statusDotSize

    private typealias T = BrandClockWidgetTokens

    var body: some View {
        HStack(alignment: .center, spacing: T.statusGap) {
            RoundedRectangle(cornerRadius: T.statusDotRadius)
                .fill(open ? T.statusDotOpenBg : T.statusDotClosedBg)
                .frame(width: dot, height: dot)
                .accessibilityHidden(true)
            Text(verbatim: text)
                .brandLinedFont(size: T.statusFontSize, weight: BrandTextTokens.fontWeight, lineHeight: BrandTextTokens.lineHeight)
                .foregroundStyle(T.statusColor)
                .fixedSize(horizontal: false, vertical: true)
        }
        // Se lee como el estado del widget, una sola vez al llegar (el `role="status"` de la web). No lleva datos, así que
        // no cambia con el tic: solo cuando cambia lo que pasa («Trabajando» → «En pausa»), y entonces se anuncia con la
        // prioridad por defecto, la de una región viva educada.
        .accessibilityElement(children: .combine)
        .onChange(of: text) { _, new in
            AccessibilityNotification.Announcement(new).post()
        }
    }
}

/// La cifra del widget —el tiempo trabajado— y su etiqueta. Se lee como una sola cosa («Trabajado hoy, 2 h 14 min») y
/// lleva el rasgo de que cambia a menudo: VoiceOver no la anuncia a cada tic. Con `labelHidden` la etiqueta no se pinta,
/// pero sigue siendo la etiqueta de accesibilidad (el `VisuallyHidden` de la web).
private struct ClockWidgetElapsed: View {
    let value: String
    let label: String
    let labelHidden: Bool

    private typealias T = BrandClockWidgetTokens

    var body: some View {
        VStack(alignment: .leading, spacing: T.headerGap) {
            Text(verbatim: value)
                .brandLinedFont(size: T.elapsedFontSize, weight: T.elapsedFontWeight, lineHeight: T.elapsedLineHeight,
                                relativeTo: .title)
                .monospacedDigit()
                .foregroundStyle(T.elapsedColor)
                .fixedSize(horizontal: false, vertical: true)
            if !labelHidden {
                Text(verbatim: label)
                    .brandLinedFont(size: T.elapsedLabelFontSize, weight: BrandTextTokens.fontWeight, lineHeight: BrandTextTokens.lineHeight)
                    .foregroundStyle(T.elapsedLabelColor)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: label))
        .accessibilityValue(Text(verbatim: value))
        .accessibilityAddTraits(.updatesFrequently)
    }
}

/// Lo que ocupa el sitio de la cifra antes del primer fichaje: una frase («No has fichado aún»), dos peldaños por debajo
/// de la cifra y con el peso del cuerpo (`clock-widget.not-started-*`). Se lee sola: no cuenta nada, así que no lleva el
/// rasgo `updatesFrequently` ni la etiqueta de la cifra.
private struct ClockWidgetNotStarted: View {
    let text: String

    private typealias T = BrandClockWidgetTokens

    var body: some View {
        Text(verbatim: text)
            .brandLinedFont(size: T.notStartedFontSize, weight: T.notStartedFontWeight, lineHeight: T.notStartedLineHeight,
                            relativeTo: .title2)
            .foregroundStyle(T.notStartedColor)
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// El aviso de error: el `Alert tone="error"` de React (relleno de error, borde del mismo color y texto del relleno).
/// Se anuncia al aparecer y al cambiar, como el `role="alert"` de la web.
private struct ClockWidgetErrorNotice: View {
    let message: String

    private typealias A = BrandAlertTokens

    var body: some View {
        Text(verbatim: message)
            .brandLinedFont(size: A.descriptionFontSize, weight: BrandTextTokens.fontWeight, lineHeight: A.descriptionLineHeight)
            .foregroundStyle(A.errorDescriptionColor)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.vertical, A.paddingBlock)
            .padding(.horizontal, A.paddingInline)
            .background(A.errorBg)
            .overlay(Rectangle().strokeBorder(A.errorBorderColor, lineWidth: A.borderWidth))
            .onAppear { announce() }
            .onChange(of: message) { _, _ in announce() }
    }

    private func announce() {
        var announcement = AttributedString(message)
        announcement.accessibilitySpeechAnnouncementPriority = .high
        AccessibilityNotification.Announcement(announcement).post()
    }
}

/// La tabla de tramos: el `Table size="sm"` de React con entrada, salida y duración, y una fila de total si hay más
/// de un tramo. Cada fila se lee como una sola cosa («Entrada 08:02, Salida 09:30, Duración 1 h 28 min»).
private struct ClockWidgetEntriesTable: View {
    let entries: [ClockEntry]
    let instant: Date
    let messages: ClockWidgetMessages
    let formatter: DateFormatter
    let duration: (Int) -> String
    let total: String

    private typealias T = BrandTableTokens

    var body: some View {
        Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
            GridRow {
                header(messages.in)
                header(messages.out)
                header(messages.duration)
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            line(T.headerBorderColor, T.headerBorderWidth)

            ForEach(Array(entries.enumerated()), id: \.element.id) { index, entry in
                let start = formatter.string(from: entry.start)
                let end = entry.end.map { formatter.string(from: $0) } ?? messages.running
                let minutes = duration(ClockDuration.entryMinutes(entry, now: instant))
                GridRow {
                    cell(start)
                    cell(end)
                    cell(minutes)
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(verbatim: "\(messages.in) \(start), \(messages.out) \(end), \(messages.duration) \(minutes)"))
                // La última fila del cuerpo no lleva línea inferior: la de arriba del pie (o nada) la cierra.
                if index < entries.count - 1 { line(T.rowBorderColor, T.borderWidth) }
            }

            if entries.count > 1 {
                line(T.footerBorderColor, T.footerBorderWidth)
                GridRow {
                    cell(messages.total, weight: T.footerFontWeight)
                        .gridCellColumns(2)
                    cell(total, weight: T.footerFontWeight)
                }
                .background(T.footerBg)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(verbatim: "\(messages.total), \(total)"))
                // Las celdas del pie conservan su línea inferior: solo la última fila del cuerpo la pierde.
                line(T.rowBorderColor, T.borderWidth)
            }
        }
        .foregroundStyle(T.color)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(verbatim: messages.entries))
    }

    private func text(_ value: String, weight: Int) -> some View {
        Text(verbatim: value)
            .brandLinedFont(size: T.smFontSize, weight: weight, lineHeight: T.lineHeight)
            .fixedSize(horizontal: false, vertical: true)
    }

    private func header(_ value: String) -> some View {
        text(value, weight: T.headerFontWeight)
            .lineLimit(1)
            .padding(.vertical, T.smHeaderPaddingBlock)
            .padding(.horizontal, T.smHeaderPaddingInline)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func cell(_ value: String, weight: Int = BrandTableTokens.fontWeight) -> some View {
        text(value, weight: weight)
            .padding(.vertical, T.smCellPaddingBlock)
            .padding(.horizontal, T.smCellPaddingInline)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func line(_ color: Color, _ width: CGFloat) -> some View {
        Rectangle().fill(color).frame(height: width)
            .gridCellColumns(3)
            .gridCellUnsizedAxes(.horizontal)
            .accessibilityHidden(true)
    }
}

#Preview("ClockWidget") {
    let start = Calendar.current.startOfDay(for: Date())
    let at = { (h: Double, m: Double) in start.addingTimeInterval(h * 3600 + m * 60) }
    let now = at(10, 0)
    let open = [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))]
    let day = [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45), end: at(11, 58)),
               ClockEntry(id: "3", start: at(12, 40), end: at(15, 5))]
    return ScrollView {
        VStack(alignment: .leading, spacing: BrandSpacing.s7) {
            BrandClockWidget(entries: [], date: "domingo, 15 de marzo", onClockIn: {}, onClockOut: {}, now: now)
            BrandClockWidget(entries: open, date: "domingo, 15 de marzo", onClockIn: {}, onClockOut: {}, now: now)
            BrandClockWidget(entries: day, date: "domingo, 15 de marzo", onClockIn: {}, onClockOut: {}, now: now) {
                BrandButton("Ver mis fichajes", variant: .text, tone: .ink) {}
            }
            BrandClockWidget(entries: open, date: "domingo, 15 de marzo", onClockIn: {}, onClockOut: {},
                             error: "No se pudo registrar la salida: vuelve a intentarlo.", now: now)
            BrandClockWidget(entries: open, onClockIn: {}, onClockOut: {}, pending: true, now: now)
            BrandClockWidget(entries: [], date: "domingo, 15 de marzo", dayState: .vacation, now: now)
            // La pantalla de fichaje del móvil: sin etiqueta bajo la cifra y el botón a todo el ancho.
            BrandClockWidget(entries: [], date: "domingo, 15 de marzo", onClockIn: {}, now: now, elapsedLabelHidden: true,
                             blockActions: true)
            BrandClockWidget(entries: open, onClockOut: {}, now: now, showEntries: false, elapsedLabelHidden: true,
                             blockActions: true)
            BrandClockWidget(entries: open, onClockOut: {})   // el reloj en vivo
        }
        .padding()
    }
}

/// Lo que está en curso: las stories `Interrupción de la desconexión`, `En pausa` y `En espera`.
#Preview("ClockWidget — en curso") {
    let start = Calendar.current.startOfDay(for: Date())
    let at = { (h: Double, m: Double) in start.addingTimeInterval(h * 3600 + m * 60) }
    let now = at(10, 0)
    return ScrollView {
        VStack(alignment: .leading, spacing: BrandSpacing.s7) {
            BrandClockWidget(entries: [ClockEntry(id: "i", start: at(9, 26))], date: "domingo, 15 de marzo",
                             dayState: .nonWorking, now: now, blockActions: true,
                             statusLabel: "Interrupción de la desconexión",
                             primaryAction: ClockWidgetPrimaryAction("Terminar la interrupción") {})
            BrandClockWidget(entries: [ClockEntry(id: "1", start: at(7, 30), end: at(10, 0))], date: "domingo, 15 de marzo",
                             onClockIn: {}, now: now, blockActions: true, statusLabel: "En pausa", statusTone: .active,
                             primaryAction: ClockWidgetPrimaryAction("Reanudar la jornada") {}) {
                BrandButton("Fichar salida", variant: .text, destructive: true) {}
            }
            BrandClockWidget(entries: [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))],
                             date: "domingo, 15 de marzo", onClockOut: {}, now: now, blockActions: true,
                             statusLabel: "En espera")
        }
        .padding()
    }
}
