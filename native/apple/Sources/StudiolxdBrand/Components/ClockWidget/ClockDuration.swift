import Foundation

/// El estado del día (`ClockWidgetDayState` de React). `working` es el único en el que se ficha: en los otros tres el
/// widget enseña por qué no hay nada que fichar y no pinta el botón.
public enum ClockWidgetDayState: String, CaseIterable, Sendable {
    case working
    case nonWorking = "non-working"
    case vacation
    case absence
}

/// El tono del punto de la línea de estado (`ClockWidgetStatusTone` de React). `active`: algo está en curso (el turno, una
/// pausa, una espera, una interrupción de la desconexión) y el punto se enciende. `neutral`: no corre nada (un día no
/// laborable, unas vacaciones) y el punto va con la línea del sistema.
public enum ClockWidgetStatusTone: String, CaseIterable, Sendable {
    case active
    case neutral
}

/// La acción principal que la app pone en el sitio del botón de fichar (`primaryAction` de React): la que cierra lo que
/// está en curso («Terminar la interrupción», «Reanudar la jornada»). Con ella el widget no pinta «Fichar entrada» ni
/// «Fichar salida».
public struct ClockWidgetPrimaryAction {
    /// El texto del botón, ya traducido.
    public let label: String
    /// La acción hace perder algo o lo cierra: el botón va en `outline` destructivo, como «Fichar salida». Por defecto
    /// `false`: botón `primary`.
    public let destructive: Bool
    /// Se llama al pulsar el botón.
    public let action: () -> Void

    public init(_ label: String, destructive: Bool = false, action: @escaping () -> Void) {
        self.label = label
        self.destructive = destructive
        self.action = action
    }
}

/// Lo que pinta el widget, decidido sin vista: el título y el nombre del widget, la línea del punto, si hay cifra y qué
/// botón ocupa el sitio del de fichar. Las mismas reglas que `ClockWidget.tsx`, y lo que comprueban las pruebas de lógica.
struct ClockWidgetLayout: Equatable {
    enum Action: Equatable { case none, clockIn, clockOut, primary }

    /// El título que se pinta; `nil` con `showTitle: false`.
    let title: String?
    /// La etiqueta de accesibilidad del widget: el título sin pintar, solo cuando no se pinta (pintado, ya lo lee
    /// VoiceOver como encabezado). El `aria-label` de la `<section>` en React.
    let accessibilityLabel: String?
    /// La cabecera (título, fecha y línea del punto) existe: sin ninguna de las tres no se pinta, ni su hueco.
    let showsHeader: Bool
    /// El texto de la línea del punto; `nil`, sin línea.
    let status: String?
    /// El punto encendido (`status-dot-open-bg`) o apagado (`status-dot-closed-bg`).
    let statusActive: Bool
    /// La cifra (o «No has fichado aún») y la tabla: en `working`, y en cualquier día con algún tramo.
    let showsClock: Bool
    /// El botón que ocupa el sitio del de fichar.
    let action: Action
    /// Lo que se elige antes de la acción (`beforeActions`) se pinta, encima del botón: solo si llega y hay botón.
    let showsBeforeActions: Bool

    init(
        entries: [ClockEntry], dayState: ClockWidgetDayState, messages: ClockWidgetMessages,
        dayStateLabel: String? = nil, statusLabel: String? = nil, statusTone: ClockWidgetStatusTone? = nil,
        hasPrimaryAction: Bool = false, hasClockIn: Bool = false, hasClockOut: Bool = false,
        titleLabel: String? = nil, showTitle: Bool = true, hasDate: Bool = false, hasBeforeActions: Bool = false
    ) {
        let running = ClockDuration.isRunning(entries)
        let working = dayState == .working
        let label = statusLabel.flatMap { $0.isEmpty ? nil : $0 }
        let resolvedTitle = titleLabel ?? messages.title
        title = showTitle ? resolvedTitle : nil
        accessibilityLabel = showTitle ? nil : resolvedTitle
        status = label ?? dayStateLabel ?? messages.dayState(dayState)
        showsHeader = showTitle || hasDate || status != nil
        statusActive = (statusTone ?? (running ? .active : .neutral)) == .active
        showsClock = working || !entries.isEmpty
        action = hasPrimaryAction ? .primary
            : working && running && hasClockOut ? .clockOut
            : working && !running && hasClockIn ? .clockIn
            : .none
        // Sin botón no hay nada que preparar: el hueco de encima no se pinta.
        showsBeforeActions = hasBeforeActions && action != .none
    }
}

/// Un tramo fichado: la entrada y, si ya se fichó, la salida (`ClockEntry` de React). Sin `end`, es el turno abierto.
public struct ClockEntry: Identifiable, Hashable, Sendable {
    public let id: String
    /// Cuándo se fichó la entrada.
    public let start: Date
    /// Cuándo se fichó la salida. `nil` mientras el tramo sigue abierto.
    public let end: Date?

    public init(id: String, start: Date, end: Date? = nil) {
        self.id = id
        self.start = start
        self.end = end
    }
}

/// La aritmética del fichaje, la misma que `clockDuration.ts`: aparte de la vista para poder probarla sin montar nada.
public enum ClockDuration {
    /// Los minutos de un tramo. Uno abierto se mide contra `now`; uno que acaba antes de empezar —un reloj que se movió
    /// hacia atrás— cuenta cero en vez de restar del total del día. Redondea al minuto como `Math.round` (las medias,
    /// hacia arriba).
    public static func entryMinutes(_ entry: ClockEntry, now: Date) -> Int {
        let end = entry.end ?? now
        let minutes = (end.timeIntervalSince(entry.start) / 60).rounded(.toNearestOrAwayFromZero)
        return max(0, Int(minutes))
    }

    /// Los minutos del día: la suma de todos los tramos, con el abierto medido contra `now`.
    public static func clockedMinutes(_ entries: [ClockEntry], now: Date) -> Int {
        entries.reduce(0) { $0 + entryMinutes($1, now: now) }
    }

    /// Si hay algún tramo sin salida: el turno está abierto.
    public static func isRunning(_ entries: [ClockEntry]) -> Bool {
        entries.contains { $0.end == nil }
    }

    /// Las horas y los minutos de una cantidad de minutos (`Math.floor(m / 60)`, `m % 60`).
    public static func split(_ minutes: Int) -> (hours: Int, minutes: Int) {
        (minutes / 60, minutes % 60)
    }

    /// El formateador de la hora de cada tramo: el `hour: '2-digit', minute: '2-digit'` de `Intl` (la hora con dos
    /// cifras también en los idiomas de 12 horas: «08:02 AM»), en el idioma y el huso dados.
    public static func timeFormatter(locale: Locale, timeZone: TimeZone?) -> DateFormatter {
        let formatter = DateFormatter()
        formatter.locale = locale
        formatter.timeZone = timeZone ?? .current
        formatter.setLocalizedDateFormatFromTemplate("jjmm")
        formatter.dateFormat = twoDigitHour(formatter.dateFormat)
        return formatter
    }

    /// `H:mm` → `HH:mm`, `h:mm a` → `hh:mm a`: la hora sin cero delante del patrón local pasa a dos cifras.
    static func twoDigitHour(_ pattern: String) -> String {
        var result = ""
        var index = pattern.startIndex
        var quoted = false
        while index < pattern.endIndex {
            let char = pattern[index]
            if char == "'" { quoted.toggle() }
            if !quoted, "HhkK".contains(char) {
                var run = 0
                var end = index
                while end < pattern.endIndex, pattern[end] == char { run += 1; end = pattern.index(after: end) }
                result += String(repeating: char, count: max(2, run))
                index = end
                continue
            }
            result.append(char)
            index = pattern.index(after: index)
        }
        return result
    }
}
