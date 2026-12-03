import Foundation

/// El estado del día (`ClockWidgetDayState` de React). `working` es el único en el que se ficha: en los otros tres el
/// widget enseña por qué no hay nada que fichar y no pinta el botón.
public enum ClockWidgetDayState: String, CaseIterable, Sendable {
    case working
    case nonWorking = "non-working"
    case vacation
    case absence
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
