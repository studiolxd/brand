import SwiftUI

/// `Logo` `size`: el alto del logotipo. Las tallas de componente; para la cabecera del sitio, `xl` y `2xl`; y `3xl`, el
/// logotipo protagonista de la pantalla de entrada de una app. El ancho sale de la proporción. `2xl` y `3xl` no son
/// identificadores de Swift: los casos se llaman `xl2` y `xl3`, con `rawValue` `"2xl"` y `"3xl"`.
public enum LogoSize: String, CaseIterable, Sendable {
    case sm, md, lg, xl
    case xl2 = "2xl"
    case xl3 = "3xl"

    /// El alto, del token `logo.height-<talla>`.
    var height: CGFloat {
        switch self {
        case .sm: BrandLogoTokens.heightSm
        case .md: BrandLogoTokens.heightMd
        case .lg: BrandLogoTokens.heightLg
        case .xl: BrandLogoTokens.heightXl
        case .xl2: BrandLogoTokens.height2xl
        case .xl3: BrandLogoTokens.height3xl
        }
    }
}

/// El dibujo del logotipo como `Shape`: los trazados de React escalados a la caja, sin deformarse.
struct BrandLogoShape: Shape {
    func path(in rect: CGRect) -> Path {
        let scale = min(rect.width / BrandLogoData.width, rect.height / BrandLogoData.height)
        let transform = CGAffineTransform(translationX: rect.minX, y: rect.minY).scaledBy(x: scale, y: scale)
        var path = Path()
        for d in BrandLogoData.paths { path.addPath(SVGPathParser.path(from: d)) }
        return path.applying(transform)
    }
}

/// El logotipo de Studio LXD (`Logo` de React): el mismo dibujo, con la tinta de la superficie (`logo.color`, que en
/// oscuro pasa a claro) y el alto de una talla de componente, de modo que en una barra de 40 pt mide 40 pt.
///
/// ```swift
/// BrandLogo()                       // md: 40 pt de alto
/// BrandLogo(size: .xl2)             // la cabecera del sitio
/// BrandLogo(size: .xl3)             // el protagonista de la pantalla de entrada de una app
/// BrandLogo(accessibilityLabel: "Studio LXD")   // cuando el logotipo es lo único que nombra la pantalla
/// ```
///
/// Es **decorativo** por defecto, como en React (`aria-hidden`): el nombre lo da el botón o el título que lo envuelve.
/// Con `accessibilityLabel` se vuelve una imagen con nombre para VoiceOver. El alto no crece con el tipo dinámico: es
/// una talla de componente, igual que en la web.
public struct BrandLogo: View {
    private let size: LogoSize
    private let accessibilityLabel: String?

    public init(size: LogoSize = .md, accessibilityLabel: String? = nil) {
        self.size = size
        self.accessibilityLabel = accessibilityLabel
    }

    public var body: some View {
        let logo = BrandLogoShape()
            .fill(BrandLogoTokens.color)
            .frame(width: size.height * BrandLogoData.width / BrandLogoData.height, height: size.height)
        if let accessibilityLabel {
            logo.accessibilityElement()
                .accessibilityLabel(Text(verbatim: accessibilityLabel))
                .accessibilityAddTraits(.isImage)
        } else {
            logo.accessibilityHidden(true)
        }
    }
}

#Preview("Logo") {
    VStack(alignment: .leading, spacing: BrandSpacing.s6) {
        ForEach(LogoSize.allCases, id: \.self) { BrandLogo(size: $0) }
    }
    .padding()
}
