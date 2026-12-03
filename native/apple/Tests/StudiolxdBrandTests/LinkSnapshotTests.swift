import SwiftUI
import XCTest
@testable import StudiolxdBrand

/// Capturas del enlace. Las `…LikeStory` son además las parejas con Storybook (`native/apple/Comparisons/Link/`): el
/// mismo lienzo que la captura de React de `Atoms/Link` (480 de ancho y 16 pt de margen), en claro y oscuro.
@MainActor
final class LinkSnapshotTests: XCTestCase {
    override func setUp() async throws { StudiolxdBrand.registerFonts() }

    func testDefaultLikeStory() {
        assertBrandSnapshots(BrandLink("Ver proyectos") {}, width: 480, height: 56, named: "por-defecto", padding: 16)
    }

    /// Delante («← Volver») y detrás, separados por `spacing.5` como el `flex` de la story.
    func testWithIconLikeStory() {
        let view = HStack(alignment: .top, spacing: BrandSpacing.s5) {
            BrandLink("Volver a iniciar sesión", icon: .arrowLeft) {}
            BrandLink("Siguiente", icon: .arrow, iconPosition: .end) {}
        }
        assertBrandSnapshots(view, width: 480, height: 60, named: "con-icono", padding: 16)
    }

    /// Los tres tonos. `accent-1` solo cambia en oscuro (la lavanda); en claro cae al tono por defecto.
    func testTonesLikeStory() {
        let view = HStack(alignment: .top, spacing: BrandSpacing.s5) {
            BrandLink("¿Olvidaste tu contraseña?") {}
            BrandLink("Aviso legal", tone: .ink) {}
            BrandLink("Descubre las novedades", tone: .accent1) {}
        }
        assertBrandSnapshots(view, width: 480, height: 84, named: "tonos", padding: 16)
    }

    /// El texto y el icono crecen con el tipo dinámico.
    func testDynamicType() {
        let view = VStack(alignment: .leading, spacing: BrandSpacing.s4) {
            BrandLink("Ver historial", icon: .arrow, iconPosition: .end) {}
            BrandLink("Aviso legal", tone: .ink) {}
        }
        assertBrandSnapshots(view, width: 390, height: 200, named: "tipo-dinamico", schemes: [.light],
                             dynamicType: .accessibility3, padding: 16)
    }
}

/// Lo que no se ve en una captura: los casos de los enums, que son los de React.
final class LinkLogicTests: XCTestCase {
    func testEnumRawValuesMatchReact() {
        XCTAssertEqual(LinkTone.allCases.map(\.rawValue), ["accent", "ink", "accent-1"])
        XCTAssertEqual(LinkIconPosition.allCases.map(\.rawValue), ["start", "end"])
    }

    /// El subrayado: línea en reposo y ninguna en hover, en los tres tonos, con su hueco reservado.
    func testUnderlineTokens() {
        XCTAssertGreaterThan(BrandLinkTokens.underlineWidth, 0)
        XCTAssertEqual(BrandLinkTokens.hoverUnderlineWidth, 0)
        XCTAssertGreaterThan(BrandLinkTokens.inkUnderlineWidth, 0)
        XCTAssertEqual(BrandLinkTokens.inkHoverUnderlineWidth, 0)
        XCTAssertGreaterThan(BrandLinkTokens.accent1UnderlineWidth, 0)
        XCTAssertEqual(BrandLinkTokens.accent1HoverUnderlineWidth, 0)
        XCTAssertEqual(BrandLinkTokens.underlineOffset, BrandSpacing.s1)
    }
}
