import SwiftUI
import XCTest
@testable import StudiolxdBrand

/// Las stories de `Molecules/ClockWidget` con el mismo contenido y el mismo lienzo que su captura de React (480 de
/// ancho, 16 pt de margen y el widget a 28 rem = 448 pt, el `maxInlineSize` del decorador). El «hoy» es el del
/// catálogo (`STORY_TODAY`, 15 de marzo de 2026 a las 10:00 UTC) y el reloj va congelado con `now`.
@MainActor
final class ClockWidgetSnapshotTests: XCTestCase {
    override func setUp() async throws { StudiolxdBrand.registerFonts() }

    private let utc = TimeZone(identifier: "UTC")!
    private func at(_ h: Int, _ m: Int) -> Date {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = utc
        return calendar.date(from: DateComponents(year: 2026, month: 3, day: 15, hour: h, minute: m))!
    }
    private var now: Date { at(10, 0) }
    private let day = "domingo, 15 de marzo"
    private var closed: [ClockEntry] { [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30))] }
    private var open: [ClockEntry] { closed + [ClockEntry(id: "2", start: at(9, 45))] }
    private var fullDay: [ClockEntry] {
        [ClockEntry(id: "1", start: at(8, 2), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45), end: at(11, 58)),
         ClockEntry(id: "3", start: at(12, 40), end: at(15, 5))]
    }

    private func widget(_ entries: [ClockEntry], dayState: ClockWidgetDayState = .working, pending: Bool = false,
                        error: String? = nil) -> BrandClockWidget<EmptyView> {
        BrandClockWidget(entries: entries, date: day, dayState: dayState, onClockIn: {}, onClockOut: {}, pending: pending,
                         error: error, now: now, timeZone: utc)
    }

    private func snap<V: View>(_ view: V, height: CGFloat, named name: String,
                               file: StaticString = #filePath, testName: String = #function, line: UInt = #line) {
        assertBrandSnapshots(view.frame(width: 448, alignment: .leading), width: 480, height: height, named: name,
                             padding: 16, file: file, testName: testName, line: line)
    }

    func testNotClockedInLikeStory() { snap(widget([]), height: 211, named: "sin-fichar") }

    func testOpenShiftLikeStory() { snap(widget(open), height: 408, named: "turno-abierto") }

    func testClosedDayLikeStory() { snap(widget(fullDay), height: 446, named: "jornada-cerrada") }

    func testWithFooterLikeStory() {
        let view = BrandClockWidget(entries: closed, date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc) {
            BrandButton("Ver mis fichajes", variant: .text, tone: .ink) {}
        }
        snap(view, height: 379, named: "con-pie")
    }

    /// Sin etiqueta bajo la cifra y sin la tabla: la pantalla de fichaje de un móvil.
    func testElapsedLabelHiddenLikeStory() {
        let view = BrandClockWidget(entries: open, date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc,
                                    showEntries: false, elapsedLabelHidden: true)
        snap(view, height: ClockWidgetSnapshotHeights.labelHidden, named: "sin-etiqueta")
    }

    /// El botón de fichar a todo el ancho, antes del primer fichaje.
    func testBlockActionsLikeStory() {
        let view = BrandClockWidget(entries: [], date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc,
                                    blockActions: true)
        snap(view, height: ClockWidgetSnapshotHeights.blockActions, named: "boton-ancho-completo")
    }

    func testVacationLikeStory() { snap(widget([], dayState: .vacation), height: 133, named: "vacaciones") }

    func testErrorLikeStory() {
        snap(widget(open, error: "No se pudo registrar la salida: vuelve a intentarlo."), height: 482, named: "error")
    }

    func testPendingLikeStory() { snap(widget(open, pending: true), height: 408, named: "fichando") }

    // MARK: Lo que está en curso

    /// Fuera de la jornada: el tramo de la interrupción, abierto, en un día no laborable.
    func testInterruptionLikeStory() {
        let view = BrandClockWidget(entries: [ClockEntry(id: "i", start: at(9, 26))], date: day, dayState: .nonWorking,
                                    onClockIn: {}, onClockOut: {}, now: now, timeZone: utc, blockActions: true,
                                    statusLabel: "Interrupción de la desconexión",
                                    primaryAction: ClockWidgetPrimaryAction("Terminar la interrupción") {})
        snap(view, height: ClockWidgetSnapshotHeights.interruption, named: "interrupcion")
    }

    /// Dentro de la jornada: lo trabajado, parado; «Reanudar la jornada» en el sitio de fichar y «Fichar salida» en el pie.
    func testPausedLikeStory() {
        let view = BrandClockWidget(entries: [ClockEntry(id: "1", start: at(7, 30), end: at(10, 0))], date: day,
                                    onClockIn: {}, onClockOut: {}, now: now, timeZone: utc, blockActions: true,
                                    statusLabel: "En pausa", statusTone: .active,
                                    primaryAction: ClockWidgetPrimaryAction("Reanudar la jornada") {}) {
            BrandButton("Fichar salida", variant: .text, destructive: true) {}
        }
        snap(view, height: ClockWidgetSnapshotHeights.paused, named: "en-pausa")
    }

    /// En espera: la cifra de trabajo corre y el botón es «Fichar salida», como siempre.
    func testWaitingLikeStory() {
        let view = BrandClockWidget(entries: open, date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc,
                                    blockActions: true, statusLabel: "En espera")
        snap(view, height: ClockWidgetSnapshotHeights.waiting, named: "en-espera")
    }

    /// Sin título y sin acciones: una interrupción terminada, debajo del título de la pantalla.
    func testWithoutTitleLikeStory() {
        let view = BrandClockWidget(entries: [ClockEntry(id: "i", start: at(9, 26), end: at(9, 58))], now: now,
                                    timeZone: utc, showTitle: false)
        snap(view, height: ClockWidgetSnapshotHeights.withoutTitle, named: "sin-titulo")
    }

    /// La modalidad, encima de «Fichar entrada» (`beforeActions`); el enlace al histórico, en el pie.
    func testBeforeActionsLikeStory() {
        let view = BrandClockWidget(entries: [], date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc,
                                    blockActions: true) {
            BrandSelectField("Modalidad", selection: .constant("presencial"),
                             options: [.option("presencial", "Presencial"), .option("remota", "A distancia")])
        } footer: {
            BrandLink("Ver mis fichajes", tone: .ink) {}
        }
        snap(view, height: ClockWidgetSnapshotHeights.beforeActions, named: "con-modalidad")
    }

    /// Con una talla de accesibilidad intermedia (AX3) los tramos ya van apilados y nada se corta.
    func testAccessibilityDynamicType() {
        assertBrandSnapshots(widget(open).frame(width: 358, alignment: .leading), width: 390, height: 1100,
                             named: "tipo-dinamico", schemes: [.light], dynamicType: .accessibility3, padding: 16)
    }

    // MARK: Texto grande

    /// Un tramo cerrado y otro abierto, en un iPhone SE (375 pt) con la talla más grande (AX5): los tramos se apilan, un
    /// bloque por tramo, y ni las horas ni «en curso» se parten por dentro. El total, igual. En claro y en oscuro.
    func testLargestAccessibilitySizeOnIPhoneSE() {
        let entries = [ClockEntry(id: "1", start: at(8, 0), end: at(9, 30)), ClockEntry(id: "2", start: at(9, 45))]
        let view = BrandClockWidget(entries: entries, date: day, onClockOut: {}, now: now, timeZone: utc, blockActions: true)
        assertBrandSnapshots(view.frame(width: 343, alignment: .leading), width: 375, height: ClockWidgetSnapshotHeights.ax5,
                             named: "texto-grande-ax5", dynamicType: .accessibility5, padding: 16)
    }

    /// La pareja de la story `Texto grande` de React (un contenedor estrecho, 15 rem = 240 pt): el mismo contenido, con
    /// los tramos apilados por la talla AX1 —en nativo el contenedor no decide, decide la letra—.
    func testComparisonLargeText() {
        let view = BrandClockWidget(entries: open, date: day, onClockIn: {}, onClockOut: {}, now: now, timeZone: utc)
        assertBrandSnapshots(view.frame(width: 240, alignment: .leading), width: 272,
                             height: ClockWidgetSnapshotHeights.largeText, named: "texto-grande",
                             dynamicType: .accessibility1, padding: 16)
    }
}

/// El alto de los lienzos nuevos es el de la captura de React de su story (a @1x), para que las parejas casen.
enum ClockWidgetSnapshotHeights {
    static let labelHidden: CGFloat = 215
    static let blockActions: CGFloat = 211
    static let interruption: CGFloat = 356
    static let paused: CGFloat = 404
    static let waiting: CGFloat = 433
    static let withoutTitle: CGFloat = 183
    static let beforeActions: CGFloat = 344
    /// iPhone SE con AX5: el widget entero, más alto que la pantalla (667 pt), como el contenido de un `ScrollView`.
    /// `largeText` es más alto que la story de React (433): en nativo la letra crece con la talla y en la web no.
    static let ax5: CGFloat = 990
    static let largeText: CGFloat = 590
}
