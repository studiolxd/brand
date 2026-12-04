import SwiftUI
import XCTest
@testable import StudiolxdBrand

/// Capturas de la tarjeta-enlace. Las `…LikeStory` son además las parejas con Storybook (`native/apple/Comparisons/Card/`):
/// el mismo lienzo que la captura de React de `Molecules/Card` (480 de ancho, 16 pt de margen y la tarjeta a todo el
/// ancho que queda, 448), en claro y oscuro.
@MainActor
final class CardSnapshotTests: XCTestCase {
    override func setUp() async throws { StudiolxdBrand.registerFonts() }

    private func snap<V: View>(_ view: V, height: CGFloat, named name: String,
                               file: StaticString = #filePath, testName: String = #function, line: UInt = #line) {
        assertBrandSnapshots(view.frame(width: 448, alignment: .leading), width: 480, height: height, named: name,
                             padding: 16, file: file, testName: testName, line: line)
    }

    func testPrimaryLikeStory() {
        snap(BrandCard("Diseño instruccional",
                       description: "Creamos experiencias de aprendizaje efectivas y atractivas centradas en el usuario.",
                       ctaLabel: "Ver más sobre diseño instruccional", tone: .primary) {},
             height: CardSnapshotHeights.primary, named: "primary")
    }

    func testOutlineLikeStory() {
        snap(BrandCard("Plataformas LMS",
                       description: "Desarrollamos plataformas de aprendizaje adaptadas a tu identidad visual.",
                       ctaLabel: "Ver más sobre plataformas LMS") {},
             height: CardSnapshotHeights.outline, named: "outline")
    }

    func testAccent2LikeStory() {
        snap(BrandCard("Plataformas elearning",
                       description: "Desarrollamos plataformas elearning adaptadas a tu identidad visual y centradas en las personas usuarias para lograr una experiencia de aprendizaje gratificante.",
                       ctaLabel: "Ver más sobre plataformas elearning", tone: .accent2) {},
             height: CardSnapshotHeights.accent2, named: "accent-2")
    }

    /// El menú de la app: solo título y flecha.
    func testTitleOnlyLikeStory() {
        snap(BrandCard("Fichar", ctaLabel: "Ir al fichaje", tone: .primary) {},
             height: CardSnapshotHeights.titleOnly, named: "solo-titulo")
    }

    /// Los seis tonos, con y sin flecha, y la de dirección.
    func testTones() {
        let view = VStack(alignment: .leading, spacing: BrandSpacing.s4) {
            ForEach(CardTone.allCases, id: \.self) { tone in
                BrandCard(tone.rawValue, ctaLabel: tone == .outline ? nil : "Ver más", tone: tone) {}
            }
        }
        assertBrandSnapshots(view, width: 390, height: 900, named: "tonos", padding: 16)
    }

    /// El título y la descripción crecen con el tipo dinámico; la flecha y el aire, no.
    func testDynamicType() {
        let view = BrandCard("Fichar", description: "Registra la entrada y la salida.", ctaLabel: "Ir al fichaje",
                             tone: .primary) {}
        assertBrandSnapshots(view, width: 390, height: 520, named: "tipo-dinamico", schemes: [.light],
                             dynamicType: .accessibility3, padding: 16)
    }
}

/// El alto de cada lienzo es el de la captura de React de la story (a @1x), para que las parejas casen.
enum CardSnapshotHeights {
    static let primary: CGFloat = 290
    static let outline: CGFloat = 292
    static let accent2: CGFloat = 350
    static let titleOnly: CGFloat = 170
}

/// Lo que no se ve en una captura: los casos del enum, que son los de React, y lo que lee el lector de pantalla.
final class CardLogicTests: XCTestCase {
    func testEnumRawValuesMatchReact() {
        XCTAssertEqual(CardTone.allCases.map(\.rawValue),
                       ["primary", "outline", "accent-1", "accent-2", "support-1", "support-2"])
    }

    /// El texto entero de la tarjeta, como el nombre accesible del `<a>` en la web; `ctaLabel` va al final.
    @MainActor
    func testAccessibilityTextIsTheWholeCard() {
        XCTAssertEqual(BrandCard("Fichar", ctaLabel: "Ir al fichaje") {}.accessibilityText, "Fichar, Ir al fichaje")
        XCTAssertEqual(BrandCard("LMS", description: "Plataformas.", ctaLabel: "Ver más") {}.accessibilityText,
                       "LMS, Plataformas., Ver más")
        XCTAssertEqual(BrandCard("Catálogo") {}.accessibilityText, "Catálogo")
    }

    /// La flecha copia la del `Arrow size="lg"` en un móvil: 72 de ancho, proporción 27 × 13 y trazo de 1.
    func testArrowCopiesTheWebMinimum() {
        XCTAssertEqual(BrandCardArrow.width, 72)
        XCTAssertEqual(BrandCardArrow.height, 72 * 13 / 27, accuracy: 0.001)
        XCTAssertEqual(BrandCardArrow.strokeWidth, BrandBorderWidth.default)
    }
}
