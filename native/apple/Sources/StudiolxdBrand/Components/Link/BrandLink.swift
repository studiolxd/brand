import CoreText
import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

/// `Link` `tone`. `accent` (por defecto): el enlace de texto y de acción, prusia en claro y amarillo en oscuro.
/// `ink`: el enlace utilitario (legal, volver), con la tinta de la superficie. `accent-1`: la lavanda, solo en
/// superficie oscura (en claro no contrasta y cae al tono por defecto, como en React).
public enum LinkTone: String, CaseIterable, Sendable {
    case accent
    case ink
    case accent1 = "accent-1"
}

/// `Link` `iconPosition`: el icono delante del texto (`start`, por defecto) o detrás.
public enum LinkIconPosition: String, CaseIterable, Sendable {
    case start
    case end
}

/// El aspecto de `Link` de la marca como `ButtonStyle`: texto con el cuerpo de la marca, el color del tono y el
/// subrayado de la web (D64) en reposo, que desaparece bajo el puntero o el dedo. Se aplica a cualquier `Button`
/// nativo cuya acción navegue (`.buttonStyle(.brandLink())`); `BrandLink` es lo mismo con texto e icono ya puestos.
public struct BrandLinkStyle: ButtonStyle {
    let tone: LinkTone

    public init(tone: LinkTone = .accent) {
        self.tone = tone
    }

    public func makeBody(configuration: Configuration) -> some View {
        BrandLinkBody(configuration: configuration, tone: tone)
    }
}

extension ButtonStyle where Self == BrandLinkStyle {
    /// El estilo de `Link`: `Button("Ver historial") { … }.buttonStyle(.brandLink())`.
    public static func brandLink(tone: LinkTone = .accent) -> BrandLinkStyle {
        BrandLinkStyle(tone: tone)
    }
}

private struct BrandLinkBody: View {
    let configuration: ButtonStyleConfiguration
    let tone: LinkTone

    @Environment(\.isFocused) private var isFocused
    @State private var isHovering = false

    private typealias T = BrandLinkTokens

    /// Bajo el puntero o con el dedo encima: el `:hover` de la web, que en táctil es la única respuesta al toque.
    private var active: Bool { isHovering || configuration.isPressed }

    private var color: Color {
        switch tone {
        case .accent: active ? T.hoverColor : T.color
        case .ink: T.inkColor
        case .accent1: active ? T.accent1HoverColor : T.accent1Color
        }
    }

    private var underlineWidth: CGFloat {
        switch tone {
        case .accent: active ? T.hoverUnderlineWidth : T.underlineWidth
        case .ink: active ? T.inkHoverUnderlineWidth : T.inkUnderlineWidth
        case .accent1: active ? T.accent1HoverUnderlineWidth : T.accent1UnderlineWidth
        }
    }

    var body: some View {
        let fontSize = BrandTextTokens.fontSize
        configuration.label
            // El subrayado es `text-decoration` (D64): bajo el texto y no bajo el icono, a la distancia del token bajo
            // los descendentes. El padding de abajo reserva su hueco, como el `padding-block-end` de la web.
            .modifier(BrandUnderlineHost(underline: underlineWidth > 0
                ? BrandTextUnderline(width: underlineWidth, offset: T.underlineOffset, color: color)
                : nil))
            .brandLinedFont(size: fontSize, weight: BrandTextTokens.fontWeight, family: BrandTextTokens.fontFamily,
                            lineHeight: BrandTextTokens.lineHeight)
            .foregroundStyle(color)
            .padding(.bottom, T.underlineOffset)
            .overlay {
                if isFocused {
                    Rectangle()
                        .stroke(T.focusRingColor, lineWidth: T.focusRingWidth)
                        .padding(-(T.focusRingOffset + T.focusRingWidth / 2))
                }
            }
            .contentShape(Rectangle())
            .brandHitTarget(height: fontSize * BrandTextTokens.lineHeight + T.underlineOffset)
            .focusEffectDisabled()
            .onHover { isHovering = $0 }
            // Es un enlace, no un botón: VoiceOver lo anuncia así.
            .accessibilityRemoveTraits(.isButton)
            .accessibilityAddTraits(.isLink)
    }
}

/// Un enlace de la marca, con las mismas props que el `Link` de React.
///
/// ```swift
/// BrandLink("Ver historial", icon: .arrow, iconPosition: .end) { path.append(.history) }   // navegación de la app (`String` ya traducido)
/// BrandLink("Aviso legal", destination: legalURL, tone: .ink)                            // una dirección
/// BrandLink("studiolxd.com", destination: site, external: true, icon: .externalLink, iconPosition: .end)
/// ```
///
/// Con `destination`, el enlace abre la dirección con el `openURL` del entorno, así que la app puede interceptarla
/// (`.environment(\.openURL, …)`) para llevarla a su propia navegación; con `external: true` va siempre al sistema
/// (el navegador o la app que la abra), como el `target="_blank"` de la web. Con `action`, la navegación es de la app.
public struct BrandLink: View {
    private let title: String
    private let tone: LinkTone
    private let icon: BrandIconName?
    private let iconPosition: LinkIconPosition
    private let target: Target

    @Environment(\.openURL) private var openURL

    private enum Target {
        case url(URL, external: Bool)
        case action(() -> Void)
    }

    /// Un enlace que lleva a otra pantalla de la app: `action` hace la navegación.
    public init(_ title: String, tone: LinkTone = .accent, icon: BrandIconName? = nil,
                iconPosition: LinkIconPosition = .start, action: @escaping () -> Void) {
        self.title = title
        self.tone = tone
        self.icon = icon
        self.iconPosition = iconPosition
        target = .action(action)
    }

    /// Un enlace a una dirección (`href`). `external` la abre siempre fuera de la app.
    public init(_ title: String, destination: URL, external: Bool = false, tone: LinkTone = .accent,
                icon: BrandIconName? = nil, iconPosition: LinkIconPosition = .start) {
        self.title = title
        self.tone = tone
        self.icon = icon
        self.iconPosition = iconPosition
        target = .url(destination, external: external)
    }

    public var body: some View {
        Button(action: open) {
            HStack(spacing: BrandLinkTokens.iconGap) {
                // El icono mide el texto (`size: .text`, `1em`) y es decorativo: el texto ya lo dice.
                if let icon, iconPosition == .start { BrandIcon(icon, size: .text) }
                BrandLinkTitle(text: title)
                if let icon, iconPosition == .end { BrandIcon(icon, size: .text) }
            }
        }
        .buttonStyle(.brandLink(tone: tone))
    }

    private func open() {
        switch target {
        case .action(let action): action()
        case .url(let url, external: false): openURL(url)
        case .url(let url, external: true): Self.openOutside(url)
        }
    }

    /// Abre la dirección con el sistema, sin pasar por el `openURL` del entorno.
    private static func openOutside(_ url: URL) {
        #if canImport(UIKit)
        UIApplication.shared.open(url)
        #elseif canImport(AppKit)
        NSWorkspace.shared.open(url)
        #endif
    }
}

/// El texto del enlace, con el subrayado **bajo cada línea**, como `text-decoration` en la web: un enlace largo o con el
/// tipo dinámico grande parte en varias líneas y cada una lleva la suya, del ancho de su texto. SwiftUI (iOS 17) no da
/// las líneas de un `Text`, así que se rompen con CoreText con la misma fuente y el mismo ancho, y la línea de cada una
/// cae donde la pone `BrandTextUnderline` (bajo los descendentes, a la separación del token).
private struct BrandLinkTitle: View {
    let text: String

    @Environment(\.brandTextUnderline) private var underline
    @Environment(\.brandIconTextSize) private var fontSize

    var body: some View {
        Text(verbatim: text)
            .overlay(alignment: .topLeading) {
                if let underline, underline.width > 0 {
                    GeometryReader { geometry in
                        let lines = BrandLinkLines(text: text, fontSize: fontSize)
                        Path { path in
                            for line in lines.lines(width: geometry.size.width) {
                                path.addRect(CGRect(x: 0, y: line.baseline + underline.drop(fontSize: fontSize),
                                                    width: line.width, height: underline.width))
                            }
                        }
                        .fill(underline.color)
                    }
                    .accessibilityHidden(true)
                }
            }
            // La línea ya la pinta el texto: quien subraya no la repite bajo la etiqueta entera (con el icono).
            .preference(key: BrandUnderlineClaimKey.self, value: true)
    }
}

/// Las líneas de un texto de la marca a un ancho: su ancho y su línea base, en el sistema de coordenadas del `Text`.
struct BrandLinkLines {
    let text: String
    let fontSize: CGFloat

    struct Line: Equatable {
        var width: CGFloat
        var baseline: CGFloat
    }

    func lines(width: CGFloat) -> [Line] {
        let font = brandCTFont(family: BrandTextTokens.fontFamily, size: fontSize, weight: BrandTextTokens.fontWeight)
        let ascent = CTFontGetAscent(font), natural = ascent + CTFontGetDescent(font) + CTFontGetLeading(font)
        // El paso entre líneas es el de `brandLinedFont`: el alto natural más el interlineado (nunca negativo).
        let pitch = natural + max(0, fontSize * BrandTextTokens.lineHeight - natural)
        let attributed = NSAttributedString(string: text, attributes: [kCTFontAttributeName as NSAttributedString.Key: font])
        let setter = CTFramesetterCreateWithAttributedString(attributed)
        // Medio punto de holgura: el `Text` mide lo que su línea más larga, y el redondeo no debe partirla otra vez.
        let frame = CTFramesetterCreateFrame(setter, CFRange(location: 0, length: 0),
                                             CGPath(rect: CGRect(x: 0, y: 0, width: width + 0.5, height: 100_000), transform: nil), nil)
        let ctLines = (CTFrameGetLines(frame) as? [CTLine]) ?? []
        return ctLines.enumerated().map { index, line in
            let trailing = CTLineGetTrailingWhitespaceWidth(line)
            let typographic = CGFloat(CTLineGetTypographicBounds(line, nil, nil, nil))
            return Line(width: min(width, typographic - trailing), baseline: ascent + CGFloat(index) * pitch)
        }
    }
}

#Preview("Link — tonos e iconos") {
    VStack(alignment: .leading, spacing: BrandSpacing.s4) {
        BrandLink("Ver proyectos") {}
        BrandLink("¿Olvidaste tu contraseña?") {}
        BrandLink("Aviso legal", tone: .ink) {}
        BrandLink("Descubre las novedades", tone: .accent1) {}
        BrandLink("Volver a iniciar sesión", icon: .arrowLeft) {}
        BrandLink("Siguiente", icon: .arrow, iconPosition: .end) {}
    }
    .padding()
}
