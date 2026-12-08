import SwiftUI
import XCTest
@testable import StudiolxdBrand

/// La aritmética y los textos del fichaje: los mismos casos que `ClockWidget.test.tsx`.
final class ClockWidgetLogicTests: XCTestCase {
    private let utc = TimeZone(identifier: "UTC")!
    private func at(_ h: Int, _ m: Int, _ s: Int = 0) -> Date {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = utc
        return calendar.date(from: DateComponents(year: 2026, month: 3, day: 15, hour: h, minute: m, second: s))!
    }

    func testAClosedEntryCountsItsMinutes() {
        XCTAssertEqual(ClockDuration.entryMinutes(ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), now: at(10, 0)), 88)
    }

    func testAnOpenEntryIsMeasuredAgainstNow() {
        XCTAssertEqual(ClockDuration.entryMinutes(ClockEntry(id: "1", start: at(9, 45)), now: at(10, 0)), 15)
    }

    func testAnEntryThatEndsBeforeItStartsCountsZero() {
        XCTAssertEqual(ClockDuration.entryMinutes(ClockEntry(id: "1", start: at(10, 0), end: at(9, 0)), now: at(10, 0)), 0)
    }

    func testMinutesRoundLikeMathRound() {
        // 29 s → 0; 30 s → 1 (`Math.round` sube las medias).
        XCTAssertEqual(ClockDuration.entryMinutes(ClockEntry(id: "1", start: at(9, 0), end: at(9, 0, 29)), now: at(10, 0)), 0)
        XCTAssertEqual(ClockDuration.entryMinutes(ClockEntry(id: "1", start: at(9, 0), end: at(9, 0, 30)), now: at(10, 0)), 1)
    }

    func testTheDayAddsEveryEntry() {
        let entries = [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))]
        XCTAssertEqual(ClockDuration.clockedMinutes(entries, now: at(10, 0)), 103)
        XCTAssertTrue(ClockDuration.isRunning(entries))
        XCTAssertFalse(ClockDuration.isRunning([entries[0]]))
        XCTAssertFalse(ClockDuration.isRunning([]))
    }

    func testDurationsAreWrittenLikeTheCatalogue() {
        let write = ClockWidgetMessages.es.durationValue
        XCTAssertEqual(write(0, 15), "15 min")
        XCTAssertEqual(write(2, 0), "2 h")
        XCTAssertEqual(write(1, 43), "1 h 43 min")
        XCTAssertTrue(ClockDuration.split(103) == (1, 43))
    }

    func testDayStateLabelsComeFromTheCatalogue() {
        XCTAssertNil(ClockWidgetMessages.es.dayState(.working))
        XCTAssertEqual(ClockWidgetMessages.es.dayState(.nonWorking), "Día no laborable")
        XCTAssertEqual(ClockWidgetMessages.es.dayState(.vacation), "Día de vacaciones")
        XCTAssertEqual(ClockWidgetMessages.es.dayState(.absence), "Día de ausencia")
    }

    /// «No has fichado aún» es una clave nueva con su castellano por defecto: un catálogo anterior sigue compilando.
    func testNotStartedHasItsSpanishDefault() {
        XCTAssertEqual(ClockWidgetMessages.es.notStarted, "No has fichado aún")
        let written = ClockWidgetMessages(
            title: "Time clock", clockIn: "Clock in", clockOut: "Clock out", pending: "Clocking…", elapsed: "Worked today",
            entries: "Today's entries", in: "In", out: "Out", duration: "Duration", running: "running", total: "Total",
            nonWorking: "Non-working day", vacation: "Day off", absence: "Absence",
            durationValue: { hours, minutes in "\(hours)h \(minutes)min" }
        )
        XCTAssertEqual(written.notStarted, ClockWidgetMessages.notStartedEs)
    }

    func testTimesHaveTwoDigitsLikeIntl() {
        let es = ClockDuration.timeFormatter(locale: Locale(identifier: "es_ES"), timeZone: utc)
        XCTAssertEqual(es.string(from: at(8, 2)), "08:02")
        XCTAssertEqual(ClockDuration.twoDigitHour("h:mm a"), "hh:mm a")
        XCTAssertEqual(ClockDuration.twoDigitHour("HH:mm"), "HH:mm")
        XCTAssertEqual(ClockDuration.twoDigitHour("H 'h' mm"), "HH 'h' mm")
    }

    func testDayStatesMatchReact() {
        XCTAssertEqual(ClockWidgetDayState.allCases.map(\.rawValue), ["working", "non-working", "vacation", "absence"])
    }

    // MARK: - Lo que está en curso (los casos de `ClockWidget.test.tsx`)

    private var open: [ClockEntry] { [ClockEntry(id: "1", start: at(8, 0), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))] }
    private var paused: [ClockEntry] { [ClockEntry(id: "1", start: at(7, 30), end: at(10, 0))] }

    func testStatusToneMatchesReact() {
        XCTAssertEqual(ClockWidgetStatusTone.allCases.map(\.rawValue), ["active", "neutral"])
    }

    func testStatusLabelShowsTheLineInWorking() {
        let layout = ClockWidgetLayout(entries: open, dayState: .working, messages: .es, statusLabel: "Trabajando",
                                       hasClockOut: true)
        XCTAssertEqual(layout.status, "Trabajando")
        XCTAssertTrue(layout.statusActive, "con un tramo abierto el punto se enciende solo")
    }

    func testWithoutStatusLabelWorkingHasNoLine() {
        let layout = ClockWidgetLayout(entries: open, dayState: .working, messages: .es, hasClockOut: true)
        XCTAssertNil(layout.status)
        XCTAssertEqual(layout.action, .clockOut)
    }

    func testStatusLabelWinsAndStatusToneDecidesTheDot() {
        let paused = ClockWidgetLayout(entries: paused, dayState: .working, messages: .es, dayStateLabel: "Otro",
                                       statusLabel: "En pausa", statusTone: .active)
        XCTAssertEqual(paused.status, "En pausa")
        XCTAssertTrue(paused.statusActive)
        let waiting = ClockWidgetLayout(entries: open, dayState: .working, messages: .es, statusLabel: "En espera",
                                        statusTone: .neutral)
        XCTAssertFalse(waiting.statusActive)
    }

    func testPrimaryActionReplacesTheClockButtons() {
        let closed = ClockWidgetLayout(entries: paused, dayState: .working, messages: .es, hasPrimaryAction: true,
                                       hasClockIn: true, hasClockOut: true)
        XCTAssertEqual(closed.action, .primary)
        let running = ClockWidgetLayout(entries: open, dayState: .working, messages: .es, hasPrimaryAction: true,
                                        hasClockIn: true, hasClockOut: true)
        XCTAssertEqual(running.action, .primary)
        let nonWorking = ClockWidgetLayout(entries: [], dayState: .nonWorking, messages: .es, hasPrimaryAction: true)
        XCTAssertEqual(nonWorking.action, .primary, "la acción principal sale también en un día sin tramos")
    }

    func testAnInterruptionOnANonWorkingDayShowsTheClock() {
        let interruption = [ClockEntry(id: "i", start: at(9, 26))]
        let layout = ClockWidgetLayout(entries: interruption, dayState: .nonWorking, messages: .es,
                                       statusLabel: "Interrupción de la desconexión", hasPrimaryAction: true,
                                       hasClockIn: true)
        XCTAssertEqual(layout.status, "Interrupción de la desconexión")
        XCTAssertTrue(layout.statusActive)
        XCTAssertTrue(layout.showsClock)
        XCTAssertEqual(layout.action, .primary)
        XCTAssertEqual(ClockDuration.clockedMinutes(interruption, now: at(10, 0)), 34)
    }

    func testANonWorkingDayWithoutEntriesStaysAsBefore() {
        let layout = ClockWidgetLayout(entries: [], dayState: .nonWorking, messages: .es, hasClockIn: true)
        XCTAssertEqual(layout.status, "Día no laborable")
        XCTAssertFalse(layout.statusActive)
        XCTAssertFalse(layout.showsClock)
        XCTAssertEqual(layout.action, .none, "en un día en el que no se ficha no hay botón de fichar")
    }

    // MARK: Sin título

    func testTheTitleIsPaintedByDefaultAndIsNotRepeatedAsALabel() {
        let layout = ClockWidgetLayout(entries: paused, dayState: .working, messages: .es)
        XCTAssertEqual(layout.title, "Fichaje")
        XCTAssertNil(layout.accessibilityLabel, "pintado, VoiceOver ya lo lee como encabezado")
        XCTAssertTrue(layout.showsHeader)
    }

    func testWithoutTitleItIsStillTheLabel() {
        let layout = ClockWidgetLayout(entries: paused, dayState: .working, messages: .es, showTitle: false)
        XCTAssertNil(layout.title)
        XCTAssertEqual(layout.accessibilityLabel, "Fichaje")
        let custom = ClockWidgetLayout(entries: paused, dayState: .working, messages: .es, titleLabel: "Mi jornada",
                                       showTitle: false)
        XCTAssertEqual(custom.accessibilityLabel, "Mi jornada")
    }

    /// La story `Sin título`: una interrupción terminada, en `working` y sin acciones. Sin título, fecha ni línea del
    /// punto no queda cabecera; lo demás, igual.
    func testWithoutTitleNorDateNorStatusThereIsNoHeader() {
        let finished = [ClockEntry(id: "i", start: at(9, 26), end: at(9, 58))]
        let layout = ClockWidgetLayout(entries: finished, dayState: .working, messages: .es, showTitle: false)
        XCTAssertFalse(layout.showsHeader)
        XCTAssertTrue(layout.showsClock)
        XCTAssertEqual(layout.action, .none)
        XCTAssertEqual(ClockDuration.clockedMinutes(finished, now: at(10, 0)), 32)
        XCTAssertTrue(ClockWidgetLayout(entries: finished, dayState: .working, messages: .es, showTitle: false,
                                        hasDate: true).showsHeader)
        let waiting = ClockWidgetLayout(entries: open, dayState: .working, messages: .es, statusLabel: "En espera",
                                        hasClockOut: true, showTitle: false)
        XCTAssertTrue(waiting.showsHeader)
        XCTAssertEqual(waiting.status, "En espera")
        XCTAssertEqual(waiting.action, .clockOut)
    }

    // MARK: Antes de la acción

    /// `beforeActions` va encima del botón: se pinta si llega y hay botón, sea el de fichar o `primaryAction`.
    func testBeforeActionsIsPaintedOnlyWithAnAction() {
        XCTAssertTrue(ClockWidgetLayout(entries: [], dayState: .working, messages: .es, hasClockIn: true,
                                        hasBeforeActions: true).showsBeforeActions)
        XCTAssertTrue(ClockWidgetLayout(entries: open, dayState: .working, messages: .es, hasClockOut: true,
                                        hasBeforeActions: true).showsBeforeActions)
        XCTAssertTrue(ClockWidgetLayout(entries: [], dayState: .nonWorking, messages: .es, hasPrimaryAction: true,
                                        hasBeforeActions: true).showsBeforeActions)
        XCTAssertFalse(ClockWidgetLayout(entries: [], dayState: .working, messages: .es, hasClockIn: true).showsBeforeActions,
                       "sin `beforeActions` no queda hueco")
    }

    func testWithoutAnActionBeforeActionsIsNotPainted() {
        // Sin manejador, en un día en el que no se ficha y con el turno cerrado sin `onClockIn`: no hay botón.
        XCTAssertFalse(ClockWidgetLayout(entries: [], dayState: .working, messages: .es, hasBeforeActions: true).showsBeforeActions)
        XCTAssertFalse(ClockWidgetLayout(entries: [], dayState: .vacation, messages: .es, hasClockIn: true,
                                         hasBeforeActions: true).showsBeforeActions)
        XCTAssertFalse(ClockWidgetLayout(entries: open, dayState: .working, messages: .es, hasClockIn: true,
                                         hasBeforeActions: true).showsBeforeActions)
    }

    // MARK: Texto grande

    /// Con las tallas de accesibilidad los tramos se apilan; por debajo, la tabla de siempre.
    func testTheEntriesStackFromTheAccessibilitySizes() {
        for size in DynamicTypeSize.allCases {
            XCTAssertEqual(ClockWidgetEntriesArrangement.resolve(size), size.isAccessibilitySize ? .stack : .table,
                           "\(size)")
        }
        XCTAssertEqual(ClockWidgetEntriesArrangement.resolve(.xxxLarge), .table)
        XCTAssertEqual(ClockWidgetEntriesArrangement.resolve(.accessibility1), .stack)
        XCTAssertEqual(ClockWidgetEntriesArrangement.resolve(.accessibility5), .stack)
    }

    private func rows(_ entries: [ClockEntry], now: Date, messages: ClockWidgetMessages = .es) -> ClockWidgetEntryRows {
        let total = ClockDuration.clockedMinutes(entries, now: now)
        return ClockWidgetEntryRows(
            entries: entries, now: now, messages: messages,
            formatter: ClockDuration.timeFormatter(locale: Locale(identifier: "es_ES"), timeZone: utc),
            duration: { let (h, m) = ClockDuration.split($0); return messages.durationValue(h, m) }, total: total
        )
    }

    /// Cada tramo es un único elemento, que se lee igual en la tabla y apilado: los mismos casos que React.
    func testEachEntryIsReadAsOneElement() {
        let r = rows([ClockEntry(id: "1", start: at(8, 0), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))], now: at(10, 0))
        XCTAssertEqual(r.rows.map(\.accessibilityLabel), [
            "De 08:00 a 09:30, 1 hora 30 minutos",
            "Desde las 09:45, en curso, 15 minutos",
        ])
        XCTAssertEqual(r.rows.map(\.end), ["09:30", "en curso"])
        XCTAssertEqual(r.rows.map(\.duration), ["1 h 30 min", "15 min"])
        XCTAssertEqual(r.total?.value, "1 h 45 min")
        XCTAssertEqual(r.total?.accessibilityLabel, "Total, 1 hora 45 minutos")
    }

    func testASingleEntryHasNoTotal() {
        XCTAssertNil(rows([ClockEntry(id: "1", start: at(8, 0), end: at(9, 30))], now: at(10, 0)).total)
    }

    func testTheArticleAgreesWithOneOClock() {
        let r = rows([ClockEntry(id: "n", start: at(1, 0))], now: at(1, 30))
        XCTAssertEqual(r.rows.first?.accessibilityLabel, "Desde la 01:00, en curso, 30 minutos")
    }

    func testSpokenDurationsComeFromTheCatalogue() {
        let say = ClockWidgetMessages.es.durationSpoken
        XCTAssertEqual(say(0, 1), "1 minuto")
        XCTAssertEqual(say(0, 45), "45 minutos")
        XCTAssertEqual(say(1, 0), "1 hora")
        XCTAssertEqual(say(2, 30), "2 horas 30 minutos")
        XCTAssertEqual(say(1, 12), "1 hora 12 minutos")
    }

    /// Un catálogo escrito antes de las claves de lectura sigue compilando y las dice en castellano; uno que las trae,
    /// manda.
    func testReadingKeysHaveTheirSpanishDefault() {
        let old = ClockWidgetMessages(
            title: "Time clock", clockIn: "Clock in", clockOut: "Clock out", pending: "Clocking…", elapsed: "Worked today",
            entries: "Today's entries", in: "In", out: "Out", duration: "Duration", running: "running", total: "Total",
            nonWorking: "Non-working day", vacation: "Day off", absence: "Absence",
            durationValue: { hours, minutes in "\(hours)h \(minutes)min" }
        )
        XCTAssertEqual(old.entryLabel("08:00", "09:30", "1 hora"), "De 08:00 a 09:30, 1 hora")
        var en = old
        en.durationSpoken = { h, m in "\(h) hours \(m) minutes" }
        en.entryLabel = { s, e, d in "From \(s) to \(e), \(d)" }
        en.entryRunningLabel = { s, d in "Since \(s), running, \(d)" }
        let r = rows([ClockEntry(id: "1", start: at(8, 0), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))],
                     now: at(10, 0), messages: en)
        XCTAssertEqual(r.rows.map(\.accessibilityLabel), ["From 08:00 to 09:30, 1 hours 30 minutes",
                                                          "Since 09:45, running, 0 hours 15 minutes"])
    }

    /// Una hora, o «en curso», no se parte por dentro: espacios duros dentro y el guion pegado a la entrada.
    func testTheSpanNeverBreaksInsideATime() {
        XCTAssertEqual(ClockWidgetEntryRows.span("08:00", "10:30"), "08:00\u{00A0}– 10:30")
        XCTAssertEqual(ClockWidgetEntryRows.span("10:45", "en curso"), "10:45\u{00A0}– en\u{00A0}curso")
        XCTAssertEqual(ClockWidgetEntryRows.span("08:00 AM", "10:30 AM"), "08:00\u{00A0}AM\u{00A0}– 10:30\u{00A0}AM")
        XCTAssertEqual(ClockWidgetEntryRows.span("08:00", "10:30").filter { $0 == " " }.count, 1,
                       "el único sitio por el que se parte la línea es después del guion")
    }
}
