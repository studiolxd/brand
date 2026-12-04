import SwiftUI
import XCTest
@testable import StudiolxdBrand

/// Capturas del logotipo: las stories de `Atoms/Logo` con el mismo lienzo que su captura de React (480 de ancho y 16 pt
/// de margen), en claro y oscuro.
@MainActor
final class LogoSnapshotTests: XCTestCase {
    override func setUp() async throws { StudiolxdBrand.registerFonts() }

    func testDefaultLikeStory() {
        assertBrandSnapshots(BrandLogo(), width: 480, height: 72, named: "por-defecto", padding: 16)
    }

    /// Las seis tallas, alineadas por la base y con el salto de línea de la story (`flex-wrap`, hueco `spacing.6`).
    func testSizesLikeStory() {
        let view = VStack(alignment: .leading, spacing: BrandSpacing.s6) {
            HStack(alignment: .bottom, spacing: BrandSpacing.s6) {
                BrandLogo(size: .sm)
                BrandLogo(size: .md)
            }
            HStack(alignment: .bottom, spacing: BrandSpacing.s6) {
                BrandLogo(size: .lg)
                BrandLogo(size: .xl)
            }
            BrandLogo(size: .xl2)
            BrandLogo(size: .xl3)
        }
        assertBrandSnapshots(view, width: 480, height: 431, named: "tallas", padding: 16)
    }

    func testWidthFollowsTheDrawing() {
        // 925,5 × 265,5: a 40 pt de alto, 139,4 pt de ancho.
        let width = LogoSize.md.height * BrandLogoData.width / BrandLogoData.height
        XCTAssertEqual(width, 139.4, accuracy: 0.1)
        XCTAssertEqual(LogoSize.allCases.map(\.rawValue), ["sm", "md", "lg", "xl", "2xl", "3xl"])
        XCTAssertEqual(BrandLogoData.paths.count, 9)
        XCTAssertFalse(BrandLogoShape().path(in: CGRect(x: 0, y: 0, width: 139.4, height: 40)).isEmpty)
    }
}
