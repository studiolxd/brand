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
    /// Cómo se **dice** una duración, para VoiceOver: «2 horas 30 minutos», sin las abreviaturas de `durationValue`.
    public var durationSpoken: @Sendable (_ hours: Int, _ minutes: Int) -> String
    /// La lectura de un tramo cerrado, como un solo elemento: «De 08:00 a 10:30, 2 horas 30 minutos». Recibe las dos
    /// horas ya escritas y la duración ya dicha (`durationSpoken`).
    public var entryLabel: @Sendable (_ start: String, _ end: String, _ duration: String) -> String
    /// La lectura del tramo abierto: «Desde las 10:45, en curso, 1 hora 12 minutos».
    public var entryRunningLabel: @Sendable (_ start: String, _ duration: String) -> String

    /// `durationSpoken`, `entryLabel` y `entryRunningLabel` llevan su castellano por defecto: un catálogo escrito antes
    /// de que existieran sigue compilando y las dice en castellano, como el respaldo de React.
    public init(
        title: String, clockIn: String, clockOut: String, pending: String, elapsed: String,
        notStarted: String = ClockWidgetMessages.notStartedEs, entries: String, in: String, out: String, duration: String, running: String, total: String, nonWorking: String,
        vacation: String, absence: String, durationValue: @escaping @Sendable (_ hours: Int, _ minutes: Int) -> String,
        durationSpoken: @escaping @Sendable (_ hours: Int, _ minutes: Int) -> String = ClockWidgetMessages.durationSpokenEs,
        entryLabel: @escaping @Sendable (_ start: String, _ end: String, _ duration: String) -> String = ClockWidgetMessages.entryLabelEs,
        entryRunningLabel: @escaping @Sendable (_ start: String, _ duration: String) -> String = ClockWidgetMessages.entryRunningLabelEs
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
        self.durationSpoken = durationSpoken
        self.entryLabel = entryLabel
        self.entryRunningLabel = entryRunningLabel
    }

    /// El castellano de `notStarted`, su valor por defecto: un catálogo escrito antes de que existiera la clave sigue
    /// compilando y la dice en castellano, como el respaldo de React.
    public static let notStartedEs = "No has fichado aún"

    /// El castellano de `durationSpoken`: «2 horas 30 minutos», «1 hora», «45 minutos».
    public static let durationSpokenEs: @Sendable (Int, Int) -> String = { hours, minutes in
        let h = "\(hours) \(hours == 1 ? "hora" : "horas")"
        let m = "\(minutes) \(minutes == 1 ? "minuto" : "minutos")"
        return hours == 0 ? m : minutes == 0 ? h : "\(h) \(m)"
    }

    /// El castellano de `entryLabel`: «De 08:00 a 10:30, 2 horas 30 minutos».
    public static let entryLabelEs: @Sendable (String, String, String) -> String = { start, end, duration in
        "De \(start) a \(end), \(duration)"
    }

    /// El castellano de `entryRunningLabel`: «Desde las 10:45, en curso, 1 hora 12 minutos». El artículo concuerda con la
    /// hora: «desde la 01:00».
    public static let entryRunningLabelEs: @Sendable (String, String) -> String = { start, duration in
        let one = start.range(of: #"^0?1\D"#, options: .regularExpression) != nil
        return "Desde \(one ? "la" : "las") \(start), en curso, \(duration)"
    }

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
///
/// // Lo que se elige antes de fichar, encima del botón; lo secundario, en el pie.
/// BrandClockWidget(entries: today, onClockIn: { clockIn(mode) }) {
///     BrandSelectField("Modalidad", selection: $mode, options: modes)
/// } footer: {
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
/// - Con las tallas de accesibilidad del tipo dinámico, los tramos dejan la tabla y se apilan, un bloque por tramo
///   (`ClockWidgetEntriesArrangement`): «08:00 – 10:30» y debajo la duración, sin partir nunca una hora.
/// - `beforeActions` es lo que se elige **antes** de la acción (la modalidad al fichar la entrada): se pinta justo encima
///   del botón de fichar o de `primaryAction`, con la separación de las demás piezas (`clock-widget.gap`), y solo si hay
///   botón. El pie (`footer`) es para lo secundario, que va debajo de todo.
/// - Con `showTitle: false` el título no se pinta ni deja su hueco —la pantalla ya pone el suyo encima— y su texto pasa a
///   ser la etiqueta de accesibilidad del widget.
/// - VoiceOver: el título es un encabezado del nivel `headingLevel`; la cifra se lee con su etiqueta y no se anuncia a
///   cada tic (el `role="timer"` de la web); cada tramo es una sola lectura («De 08:00 a 10:30, 2 horas 30 minutos»),
///   en la tabla y apilado; el error se anuncia al aparecer.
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
    private let showTitle: Bool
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
    /// Borrado de tipo a propósito: un segundo parámetro genérico cambiaría `BrandClockWidget<Footer>`, y quien lo nombra
    /// (`BrandClockWidget<EmptyView>`) dejaría de compilar en una versión menor.
    private let beforeActions: AnyView?
    private let footer: Footer?

    /// El tamaño del título con el tipo dinámico: de él sale su aire inferior (`text.heading-space-after`, en em).
    @ScaledMetric(relativeTo: .title) private var headingPoints: CGFloat = 0
    /// Con las tallas de accesibilidad los tramos dejan la tabla y se apilan (`ClockWidgetEntriesArrangement`).
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private typealias T = BrandClockWidgetTokens

    /// El inicializador de fondo, con las ranuras ya construidas (`nil` = no hay). Los públicos lo envuelven.
    private init(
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
        showTitle: Bool = true,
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
        beforeActionsView: AnyView?,
        footerView: Footer?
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
        self.showTitle = showTitle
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
        self.beforeActions = beforeActionsView
        self.footer = footerView
        _headingPoints = ScaledMetric(wrappedValue: headingLevel.points, relativeTo: .title)
    }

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
    ///   - showTitle: pinta el título. Por defecto `true`. Con `false` no se pinta ni deja su hueco —para la pantalla que
    ///     ya pone su propio título encima—, pero sigue siendo la etiqueta de accesibilidad del widget (`titleLabel` o
    ///     `messages.title`). Lo demás sale igual.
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
    ///   - footer: el pie del widget, debajo de todo: lo secundario, como el enlace al histórico de fichajes. Lo que haga
    ///     falta para la acción va en `beforeActions` (el inicializador con las dos ranuras).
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
        showTitle: Bool = true,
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
        self.init(entries: entries, date: date, dayState: dayState, onClockIn: onClockIn, onClockOut: onClockOut,
                  pending: pending, disabled: disabled, error: error, now: now, locale: locale, timeZone: timeZone,
                  headingLevel: headingLevel, showTitle: showTitle, showEntries: showEntries,
                  elapsedLabelHidden: elapsedLabelHidden, blockActions: blockActions, messages: messages,
                  titleLabel: titleLabel, clockInLabel: clockInLabel, clockOutLabel: clockOutLabel,
                  pendingLabel: pendingLabel, elapsedLabel: elapsedLabel, notStartedLabel: notStartedLabel,
                  dayStateLabel: dayStateLabel, statusLabel: statusLabel, statusTone: statusTone,
                  primaryAction: primaryAction, formatDuration: formatDuration,
                  beforeActionsView: nil, footerView: Footer.self == EmptyView.self ? nil : footer())
    }

    /// Con las dos ranuras: lo que se elige antes de la acción, encima del botón, y el pie, debajo de todo.
    ///
    /// ```swift
    /// BrandClockWidget(entries: today, onClockIn: { clockIn(mode) }) {
    ///     BrandSelectField("Modalidad", selection: $mode, options: modes)
    /// } footer: {
    ///     BrandButton("Ver mis fichajes", variant: .text) { openHistory() }
    /// }
    /// ```
    ///
    /// - Parameters:
    ///   - beforeActions: lo que hay que elegir **antes** de la acción —la modalidad al fichar la entrada, por ejemplo—.
    ///     Se pinta justo encima del botón de fichar o de `primaryAction`, con la separación de las demás piezas del
    ///     widget (`clock-widget.gap`). Si no hay botón, no se pinta.
    ///   - footer: el pie, para lo secundario.
    public init<BeforeActions: View>(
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
        showTitle: Bool = true,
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
        @ViewBuilder beforeActions: () -> BeforeActions,
        @ViewBuilder footer: () -> Footer
    ) {
        self.init(entries: entries, date: date, dayState: dayState, onClockIn: onClockIn, onClockOut: onClockOut,
                  pending: pending, disabled: disabled, error: error, now: now, locale: locale, timeZone: timeZone,
                  headingLevel: headingLevel, showTitle: showTitle, showEntries: showEntries,
                  elapsedLabelHidden: elapsedLabelHidden, blockActions: blockActions, messages: messages,
                  titleLabel: titleLabel, clockInLabel: clockInLabel, clockOutLabel: clockOutLabel,
                  pendingLabel: pendingLabel, elapsedLabel: elapsedLabel, notStartedLabel: notStartedLabel,
                  dayStateLabel: dayStateLabel, statusLabel: statusLabel, statusTone: statusTone,
                  primaryAction: primaryAction, formatDuration: formatDuration,
                  beforeActionsView: BeforeActions.self == EmptyView.self ? nil : AnyView(beforeActions()),
                  footerView: Footer.self == EmptyView.self ? nil : footer())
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

    /// Los tramos, ya escritos y con su lectura: lo que comparten la tabla y la lista apilada.
    private func entryRows(at instant: Date, total: Int) -> ClockWidgetEntryRows {
        ClockWidgetEntryRows(entries: entries, now: instant, messages: messages,
                             formatter: ClockDuration.timeFormatter(locale: locale, timeZone: timeZone),
                             duration: duration, total: total)
    }

    private var layout: ClockWidgetLayout {
        ClockWidgetLayout(entries: entries, dayState: dayState, messages: messages, dayStateLabel: dayStateLabel,
                          statusLabel: statusLabel, statusTone: statusTone, hasPrimaryAction: primaryAction != nil,
                          hasClockIn: onClockIn != nil, hasClockOut: onClockOut != nil, titleLabel: titleLabel,
                          showTitle: showTitle, hasDate: date != nil, hasBeforeActions: beforeActions != nil)
    }

    /// Lo que se elige antes de la acción, encima del botón —si lo hay—, y el botón.
    @ViewBuilder private func actions(_ layout: ClockWidgetLayout) -> some View {
        // Un solo bloque, como el `<div>` de React: lo que traiga dentro va seguido, sin el espaciado del widget.
        if layout.showsBeforeActions, let beforeActions {
            VStack(alignment: .leading, spacing: 0) { beforeActions }
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        actionButton(layout.action)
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
            // Sin título, ni fecha, ni línea del punto no hay cabecera: ni su hueco.
            if layout.showsHeader {
                VStack(alignment: .leading, spacing: T.headerGap) {
                    // El título lleva su aire inferior (`text.heading-space-after`, 0,5 em) salvo si es lo último de la
                    // cabecera, como el margen del `<h2>` en la web.
                    if let title = layout.title {
                        BrandHeading(verbatim: title, level: headingLevel)
                            .padding(.bottom, date != nil || status != nil ? BrandTextTokens.headingSpaceAfter * headingPoints : 0)
                    }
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

                actions(layout)

                if showEntries && !entries.isEmpty {
                    let rows = entryRows(at: instant, total: total)
                    switch ClockWidgetEntriesArrangement.resolve(dynamicTypeSize) {
                    case .table: ClockWidgetEntriesTable(rows: rows, messages: messages)
                    case .stack: ClockWidgetEntriesStack(rows: rows, messages: messages)
                    }
                }
            } else {
                actions(layout)
            }

            if let footer {
                footer.padding(.top, T.footerMarginBlockStart)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
        // Sin el título pintado, el grupo lleva su texto como etiqueta: VoiceOver lo nombra al entrar, como la región
        // con `aria-label` de la web. Pintado, ya se lee como encabezado y no se repite.
        .modifier(ClockWidgetGroupLabel(label: layout.accessibilityLabel))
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
        showTitle: Bool = true,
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
                  headingLevel: headingLevel, showTitle: showTitle, showEntries: showEntries, elapsedLabelHidden: elapsedLabelHidden,
                  blockActions: blockActions, messages: messages, titleLabel: titleLabel, clockInLabel: clockInLabel,
                  clockOutLabel: clockOutLabel, pendingLabel: pendingLabel, elapsedLabel: elapsedLabel,
                  notStartedLabel: notStartedLabel, dayStateLabel: dayStateLabel, statusLabel: statusLabel,
                  statusTone: statusTone, primaryAction: primaryAction, formatDuration: formatDuration) { EmptyView() }
    }

    /// Sin pie y con lo que se elige antes de la acción, encima del botón (`beforeActions`); se pasa con su nombre:
    /// `BrandClockWidget(entries: today, onClockIn: { clockIn(mode) }, beforeActions: { … })`. Un cierre al final sin
    /// nombre sigue siendo el pie, como siempre (por eso este inicializador cede en la resolución de sobrecargas).
    @_disfavoredOverload
    public init<BeforeActions: View>(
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
        showTitle: Bool = true,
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
        @ViewBuilder beforeActions: () -> BeforeActions
    ) {
        self.init(entries: entries, date: date, dayState: dayState, onClockIn: onClockIn, onClockOut: onClockOut,
                  pending: pending, disabled: disabled, error: error, now: now, locale: locale, timeZone: timeZone,
                  headingLevel: headingLevel, showTitle: showTitle, showEntries: showEntries,
                  elapsedLabelHidden: elapsedLabelHidden, blockActions: blockActions, messages: messages,
                  titleLabel: titleLabel, clockInLabel: clockInLabel, clockOutLabel: clockOutLabel,
                  pendingLabel: pendingLabel, elapsedLabel: elapsedLabel, notStartedLabel: notStartedLabel,
                  dayStateLabel: dayStateLabel, statusLabel: statusLabel, statusTone: statusTone,
                  primaryAction: primaryAction, formatDuration: formatDuration,
                  beforeActionsView: BeforeActions.self == EmptyView.self ? nil : AnyView(beforeActions()), footerView: nil)
    }
}

// MARK: - Partes

/// La etiqueta del grupo del widget, solo cuando la hay: un `accessibilityLabel` vacío no es lo mismo que ninguno.
private struct ClockWidgetGroupLabel: ViewModifier {
    let label: String?

    func body(content: Content) -> some View {
        if let label {
            content.accessibilityLabel(Text(verbatim: label))
        } else {
            content
        }
    }
}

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

/// Cómo se pintan los tramos. Con las tallas de accesibilidad del tipo dinámico (de AX1 a AX5), las tres columnas no
/// caben en un móvil —las cabeceras se cortan y una hora se parte en dos líneas— y los tramos se **apilan**, un bloque
/// por tramo («08:00 – 10:30» y debajo «2 h 30 min»). Por debajo, la tabla de siempre.
///
/// Lo decide `DynamicTypeSize.isAccessibilitySize` y no `ViewThatFits`, a propósito: la disposición no cambia nunca
/// fuera de esas tallas (con `ViewThatFits`, un hueco estrecho la cambiaría también con la letra normal), es la misma
/// en todas las pantallas para una misma talla, y no salta mientras el reloj corre (la duración del tramo abierto
/// crece cada minuto y podría dejar de caber a mitad de un turno). Es el mismo umbral que ya usa `BrandButton` para
/// partir su etiqueta, y lo que React hace con su consulta de contenedor en `em`.
enum ClockWidgetEntriesArrangement: Equatable {
    case table, stack

    static func resolve(_ size: DynamicTypeSize) -> Self { size.isAccessibilitySize ? .stack : .table }
}

/// Los tramos ya escritos —entrada, salida, duración— y la lectura de VoiceOver de cada uno, que es la misma en las dos
/// disposiciones: cada tramo es un único elemento («De 08:00 a 10:30, 2 horas 30 minutos»; abierto, «Desde las 10:45,
/// en curso, 1 hora 12 minutos»). Aparte de la vista para probarlo sin montar nada.
struct ClockWidgetEntryRows: Equatable {
    struct Row: Equatable, Identifiable {
        let id: String
        let start: String
        let end: String
        let duration: String
        let accessibilityLabel: String
    }

    let rows: [Row]
    /// El total escrito y su lectura; `nil` con un solo tramo (no hay nada que sumar).
    let total: (value: String, accessibilityLabel: String)?

    init(entries: [ClockEntry], now: Date, messages: ClockWidgetMessages, formatter: DateFormatter,
         duration: (Int) -> String, total: Int) {
        let spoken = { (minutes: Int) -> String in
            let (h, m) = ClockDuration.split(minutes)
            return messages.durationSpoken(h, m)
        }
        rows = entries.map { entry in
            let start = formatter.string(from: entry.start)
            let minutes = ClockDuration.entryMinutes(entry, now: now)
            let end = entry.end.map { formatter.string(from: $0) }
            return Row(
                id: entry.id, start: start, end: end ?? messages.running, duration: duration(minutes),
                accessibilityLabel: end.map { messages.entryLabel(start, $0, spoken(minutes)) }
                    ?? messages.entryRunningLabel(start, spoken(minutes))
            )
        }
        self.total = entries.count > 1 ? (duration(total), "\(messages.total), \(spoken(total))") : nil
    }

    static func == (lhs: Self, rhs: Self) -> Bool {
        lhs.rows == rhs.rows && lhs.total?.value == rhs.total?.value
            && lhs.total?.accessibilityLabel == rhs.total?.accessibilityLabel
    }

    /// «08:00 – 10:30» sin cortes dentro de una hora: los espacios de cada hora («en curso», «08:00 AM») son duros y el
    /// guion va pegado a la entrada con otro, así que si la línea no cabe baja la salida entera.
    static func span(_ start: String, _ end: String) -> String {
        "\(nonBreaking(start))\u{00A0}– \(nonBreaking(end))"
    }

    private static func nonBreaking(_ text: String) -> String {
        text.replacingOccurrences(of: " ", with: "\u{00A0}")
    }
}

/// La tabla de tramos: el `Table size="sm"` de React con entrada, salida y duración, y una fila de total si hay más
/// de un tramo. Cada fila se lee como una sola cosa (`ClockWidgetEntryRows`).
private struct ClockWidgetEntriesTable: View {
    let rows: ClockWidgetEntryRows
    let messages: ClockWidgetMessages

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

            ForEach(Array(rows.rows.enumerated()), id: \.element.id) { index, row in
                GridRow {
                    cell(row.start)
                    cell(row.end)
                    cell(row.duration)
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(verbatim: row.accessibilityLabel))
                // La última fila del cuerpo no lleva línea inferior: la de arriba del pie (o nada) la cierra.
                if index < rows.rows.count - 1 { line(T.rowBorderColor, T.borderWidth) }
            }

            if let total = rows.total {
                line(T.footerBorderColor, T.footerBorderWidth)
                GridRow {
                    cell(messages.total, weight: T.footerFontWeight)
                        .gridCellColumns(2)
                    cell(total.value, weight: T.footerFontWeight)
                }
                .background(T.footerBg)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(verbatim: total.accessibilityLabel))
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

/// Los tramos apilados, con las tallas de accesibilidad: un bloque por tramo, con «entrada – salida» en una línea y la
/// duración debajo, separados con la línea de las filas de la tabla; el total, igual, con el fondo y el borde del pie.
/// Pinta con los tokens `clock-widget.stack-*`, que heredan los de la tabla `sm`. Sin cabeceras: no hay columnas que
/// nombrar, y VoiceOver lee cada bloque entero.
private struct ClockWidgetEntriesStack: View {
    let rows: ClockWidgetEntryRows
    let messages: ClockWidgetMessages

    private typealias T = BrandClockWidgetTokens

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(rows.rows.enumerated()), id: \.element.id) { index, row in
                block(ClockWidgetEntryRows.span(row.start, row.end), row.duration, weight: BrandTableTokens.fontWeight)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(Text(verbatim: row.accessibilityLabel))
                // Como en la tabla: el último tramo no lleva línea inferior; la cierra el borde del total (o nada).
                if index < rows.rows.count - 1 { line(T.stackBorderColor, T.stackBorderWidth) }
            }
            if let total = rows.total {
                line(T.stackTotalBorderColor, T.stackTotalBorderWidth)
                block(messages.total, total.value, weight: T.stackTotalFontWeight)
                    .background(T.stackTotalBg)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(Text(verbatim: total.accessibilityLabel))
                line(T.stackBorderColor, T.stackBorderWidth)
            }
        }
        .foregroundStyle(T.stackColor)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(verbatim: messages.entries))
    }

    private func block(_ first: String, _ second: String, weight: Int) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            text(first, weight: weight)
            text(second, weight: weight)
        }
        .padding(.vertical, T.stackPaddingBlock)
        .padding(.horizontal, T.stackPaddingInline)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func text(_ value: String, weight: Int) -> some View {
        Text(verbatim: value)
            .brandLinedFont(size: T.stackFontSize, weight: weight, lineHeight: T.stackLineHeight)
            .fixedSize(horizontal: false, vertical: true)
    }

    private func line(_ color: Color, _ width: CGFloat) -> some View {
        Rectangle().fill(color).frame(height: width).accessibilityHidden(true)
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

/// La story `Sin título`: la pantalla de fichaje del móvil pone su título («Fichar») y, en un día no laborable, su
/// `BrandEmptyState` encima; el widget, debajo, sin título ni acciones, solo da la cifra y la interrupción ya terminada.
#Preview("ClockWidget — sin título") {
    let start = Calendar.current.startOfDay(for: Date())
    let at = { (h: Double, m: Double) in start.addingTimeInterval(h * 3600 + m * 60) }
    return ScrollView {
        VStack(alignment: .leading, spacing: BrandSpacing.s7) {
            BrandClockWidget(entries: [ClockEntry(id: "i", start: at(9, 26), end: at(9, 58))], now: at(10, 0),
                             showTitle: false)
        }
        .padding()
    }
}

/// La story `Fichar entrada con modalidad`: la modalidad se elige **antes** de fichar, así que va encima del botón
/// (`beforeActions`); el enlace al histórico, que se mira después, en el pie.
#Preview("ClockWidget — fichar entrada con modalidad") {
    @Previewable @State var mode = "presencial"
    let modes: [BrandSelectEntry] = [.option("presencial", "Presencial"), .option("remota", "A distancia")]
    let start = Calendar.current.startOfDay(for: Date())
    return ScrollView {
        VStack(alignment: .leading, spacing: BrandSpacing.s7) {
            BrandClockWidget(entries: [], date: "domingo, 15 de marzo", onClockIn: {}, now: start.addingTimeInterval(10 * 3600),
                             blockActions: true) {
                BrandSelectField("Modalidad", selection: $mode, options: modes)
            } footer: {
                BrandLink("Ver mis fichajes", tone: .ink) {}
            }
        }
        .padding()
    }
}
