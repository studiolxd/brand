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
}
