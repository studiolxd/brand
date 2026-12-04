import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

/// `Card` `tone`: el color de la tarjeta. `outline` (por defecto) es el lienzo con borde prusia, que se invierte en
/// oscuro; los otros cinco son rellenos autocontenidos con tinta prusia, iguales en las dos superficies.
public enum CardTone: String, CaseIterable, Sendable {
    case primary
    case outline
    case accent1 = "accent-1"
    case accent2 = "accent-2"
    case support1 = "support-1"
    case support2 = "support-2"

    private typealias T = BrandCardTokens

    var background: Color {
        switch self {
        case .primary: T.primaryBg
        case .outline: T.outlineBg
        case .accent1: T.accent1Bg
        case .accent2: T.accent2Bg
        case .support1: T.support1Bg
        case .support2: T.support2Bg
        }
    }

    /// La tinta de la tarjeta: el título, la descripción y la flecha (en la web, `color` y los `--text-h*-color`).
    var color: Color {
        switch self {
        case .primary: T.primaryColor
        case .outline: T.outlineColor
        case .accent1: T.accent1Color
        case .accent2: T.accent2Color
        case .support1: T.support1Color
        case .support2: T.support2Color
        }
    }
}

/// La tarjeta-enlace de la marca (`Card` con `href` o `render` en React): todo el bloque navega. Título, descripción
/// opcional y —con `ctaLabel`— la flecha, en una columna que ocupa el ancho que le den.
///
/// ```swift
/// BrandCard("Fichar", ctaLabel: "Ir al fichaje", tone: .primary) { path.append(.clock) }        // navegación de la app
/// BrandCard("Plataformas LMS", description: "Desarrollamos plataformas…", ctaLabel: "Ver más") { open() }
/// BrandCard("Studio LXD", ctaLabel: "Abrir la web", destination: site, external: true)          // una dirección
/// ```
///
/// - **`ctaLabel` manda sobre la flecha**, como en React: con él, la tarjeta pinta la flecha y suma ese texto a lo que
///   lee VoiceOver («Fichar, Ir al fichaje»); sin él, no pinta ninguna de las dos cosas.
/// - Es **un solo elemento** para VoiceOver, con el título, la descripción y `ctaLabel` como etiqueta: un botón si lleva
///   una acción (la navegación de la app) y un enlace si lleva una dirección.
/// - Pulsada (y bajo el puntero en macOS y iPad), la tarjeta entera pasa a `opacity.muted`, como las filas pulsables de
///   `BrandListItem`: la web no tiene estado de pulsación en la tarjeta. Con foco de teclado, el anillo de `link.focus-ring-*`,
///   el del `<a>` en la web.
/// - Con `destination`, abre la dirección con el `openURL` del entorno (la app puede interceptarla); con `external: true`,
///   siempre con el sistema, como el `target="_blank"` de la web.
public struct BrandCard: View {
    private let title: String
    private let description: String?
    private let ctaLabel: String?
    private let tone: CardTone
    private let target: Target

    @Environment(\.openURL) private var openURL

    private enum Target {
        case url(URL, external: Bool)
        case action(() -> Void)

        var isLink: Bool {
            if case .url = self { return true }
            return false
        }
    }

    /// Una tarjeta que lleva a otra pantalla de la app: `action` hace la navegación.
    /// - Parameters:
    ///   - title: el título, ya traducido.
    ///   - description: el texto bajo el título.
    ///   - ctaLabel: el nombre de la llamada; con él, la tarjeta pinta la flecha y VoiceOver lo lee tras el título.
    ///   - tone: el color de la tarjeta. Por defecto `outline`.
    public init(_ title: String, description: String? = nil, ctaLabel: String? = nil, tone: CardTone = .outline,
                action: @escaping () -> Void) {
        self.title = title
        self.description = description
        self.ctaLabel = ctaLabel
        self.tone = tone
        target = .action(action)
    }

    /// Una tarjeta que abre una dirección (`href`). `external` la abre siempre fuera de la app.
    public init(_ title: String, description: String? = nil, ctaLabel: String? = nil, tone: CardTone = .outline,
                destination: URL, external: Bool = false) {
        self.title = title
        self.description = description
        self.ctaLabel = ctaLabel
        self.tone = tone
        target = .url(destination, external: external)
    }

    /// Lo que lee VoiceOver: el texto entero de la tarjeta, como el nombre accesible del `<a>` en la web.
    var accessibilityText: String {
        [title, description, ctaLabel].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: ", ")
    }

    public var body: some View {
        Button(action: open) {
            BrandCardContent(title: title, description: description, showsArrow: ctaLabel != nil, tone: tone)
        }
        .buttonStyle(BrandCardStyle(tone: tone))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: accessibilityText))
        .accessibilityRemoveTraits(target.isLink ? .isButton : [])
        .accessibilityAddTraits(target.isLink ? .isLink : .isButton)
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

/// La columna de la tarjeta, con el aire de la web: el `gap` de `card.gap` entre piezas, más el margen inferior del
/// título (`text.heading-space-after`, 0,5 em, salvo si es lo último) y el de la descripción
/// (`card.description-margin-block-end`).
private struct BrandCardContent: View {
    let title: String
    let description: String?
    let showsArrow: Bool
    let tone: CardTone

    private typealias T = BrandCardTokens
    private typealias TX = BrandTextTokens

    /// El tamaño del título con el tipo dinámico: de él sale su aire inferior (0,5 em).
    @ScaledMetric(relativeTo: .title) private var titlePoints: CGFloat = BrandTextTokens.size8

    var body: some View {
        VStack(alignment: .leading, spacing: T.gap) {
            // El `<h2 class="heading--size-8">` de la link-card: el peso, el interlineado y el tracking del h2 con el
            // paso 8 de la escala de títulos, en la tinta del tono (la web remapea `--text-h2-color`).
            Text(verbatim: title)
                .brandLinedFont(size: TX.size8, weight: TX.h2FontWeight, lineHeight: TX.h2LineHeight,
                                relativeTo: .title)
                .tracking(TX.h2LetterSpacing * TX.size8)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.bottom, description != nil || showsArrow ? TX.headingSpaceAfter * titlePoints : 0)

            if let description {
                Text(verbatim: description)
                    .brandLinedFont(size: T.descriptionFontSize, weight: TX.fontWeight, lineHeight: TX.lineHeight)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.bottom, T.descriptionMarginBlockEnd)
            }

            if showsArrow {
                BrandCardArrow()
                    .stroke(tone.color, lineWidth: BrandCardArrow.strokeWidth)
                    .frame(width: BrandCardArrow.width, height: BrandCardArrow.height)
            }
        }
        .foregroundStyle(tone.color)
        .padding(.top, T.paddingBlockStart)
        .padding(.bottom, T.paddingBlockEnd)
        .padding(.horizontal, T.paddingInline)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tone.background)
        .overlay {
            if tone == .outline {
                RoundedRectangle(cornerRadius: T.borderRadius)
                    .strokeBorder(T.outlineBorderColor, lineWidth: T.outlineBorderWidth)
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: T.borderRadius))
    }
}

/// La flecha de la link-card: el `Arrow size="lg"` de React (`viewBox="-0.5 5.5 27 13"`, trazo de 1 px que no escala).
struct BrandCardArrow: Shape {
    /// `arrow.width-lg` es `clamp(72px, 9.375vw, 144px)`: CSS puro, que no sale a nativo. En una pantalla de móvil la
    /// web se queda en el mínimo, 72 px, y ese es el valor que se copia (anotado en la ficha de paridad).
    static let width: CGFloat = 72
    /// La proporción del `viewBox`: 27 × 13.
    static let height: CGFloat = width * 13 / 27
    /// `stroke-width="1"` con `vector-effect: non-scaling-stroke`: un punto, mida lo que mida la flecha.
    static let strokeWidth: CGFloat = BrandBorderWidth.default

    func path(in rect: CGRect) -> Path {
        // `M0 12 H26 M20 6 L26 12 L20 18` en el `viewBox` (-0,5; 5,5; 27; 13).
        let point = { (x: CGFloat, y: CGFloat) in
            CGPoint(x: rect.minX + (x + 0.5) / 27 * rect.width, y: rect.minY + (y - 5.5) / 13 * rect.height)
        }
        var path = Path()
        path.move(to: point(0, 12))
        path.addLine(to: point(26, 12))
        path.move(to: point(20, 6))
        path.addLine(to: point(26, 12))
        path.addLine(to: point(20, 18))
        return path
    }
}

/// El estado de la tarjeta: pulsada o bajo el puntero, `opacity.muted` (la regla de las filas pulsables: sin relleno
/// nuevo); deshabilitada, `opacity.disabled`; con foco de teclado, el anillo de `link.focus-ring-*` por fuera.
private struct BrandCardStyle: ButtonStyle {
    let tone: CardTone

    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.isFocused) private var isFocused
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isHovering = false

    private typealias L = BrandLinkTokens

    func makeBody(configuration: Configuration) -> some View {
        let active = isEnabled && (configuration.isPressed || isHovering)
        configuration.label
            .opacity(!isEnabled ? BrandOpacity.disabled : active ? BrandOpacity.muted : BrandOpacity.full)
            .overlay {
                if isFocused {
                    Rectangle()
                        .stroke(L.focusRingColor, lineWidth: L.focusRingWidth)
                        .padding(-(L.focusRingOffset + L.focusRingWidth / 2))
                }
            }
            .contentShape(Rectangle())
            .focusEffectDisabled()
            .onHover { isHovering = $0 }
            .animation(reduceMotion ? nil : .easeOut(duration: BrandDuration.fast), value: active)
    }
}

#Preview("Card — tonos") {
    ScrollView {
        VStack(alignment: .leading, spacing: BrandSpacing.s5) {
            BrandCard("Fichar", ctaLabel: "Ir al fichaje", tone: .primary) {}
            BrandCard("Plataformas LMS", description: "Desarrollamos plataformas de aprendizaje adaptadas a tu identidad visual.",
                      ctaLabel: "Ver más sobre plataformas LMS") {}
            ForEach([CardTone.accent1, .accent2, .support1, .support2], id: \.self) { tone in
                BrandCard("Contenidos elearning", description: "Diseñamos contenidos multimedia interactivos.",
                          ctaLabel: "Ver más", tone: tone) {}
            }
            BrandCard("Catálogo", description: "Sin `ctaLabel`: ni flecha ni llamada.") {}
            BrandCard("Studio LXD", ctaLabel: "Abrir la web", destination: URL(string: "https://studiolxd.com")!, external: true)
        }
        .padding()
    }
}
