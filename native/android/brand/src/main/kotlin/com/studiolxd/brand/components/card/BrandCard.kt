package com.studiolxd.brand.components.card

import android.content.ActivityNotFoundException
import android.content.Intent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.net.toUri
import com.studiolxd.brand.support.BrandBasicText
import com.studiolxd.brand.support.brandBaseTextStyle
import com.studiolxd.brand.support.brandFocusRing
import com.studiolxd.brand.support.collectBrandInteractionState
import com.studiolxd.brand.support.toScaledDp
import com.studiolxd.brand.tokens.BrandBorderWidth
import com.studiolxd.brand.tokens.BrandOpacity
import com.studiolxd.brand.tokens.BrandCardTokens as T
import com.studiolxd.brand.tokens.BrandLinkTokens as L
import com.studiolxd.brand.tokens.BrandTextTokens as TX

/**
 * `Card` `tone`: el color de la tarjeta. [Outline] (por defecto) es el lienzo con borde prusia, que se invierte en oscuro;
 * los otros cinco son rellenos autocontenidos con tinta prusia, iguales en las dos superficies.
 */
enum class CardTone(val value: String) {
    Primary("primary"),
    Outline("outline"),
    Accent1("accent-1"),
    Accent2("accent-2"),
    Support1("support-1"),
    Support2("support-2"),
    ;

    internal val background
        @Composable get() = when (this) {
            Primary -> T.primaryBg
            Outline -> T.outlineBg
            Accent1 -> T.accent1Bg
            Accent2 -> T.accent2Bg
            Support1 -> T.support1Bg
            Support2 -> T.support2Bg
        }.current

    /** La tinta de la tarjeta: el título, la descripción y la flecha (en la web, `color` y los `--text-h*-color`). */
    internal val color
        @Composable get() = when (this) {
            Primary -> T.primaryColor
            Outline -> T.outlineColor
            Accent1 -> T.accent1Color
            Accent2 -> T.accent2Color
            Support1 -> T.support1Color
            Support2 -> T.support2Color
        }.current
}

/** Lo que lee TalkBack: el texto entero de la tarjeta, como el nombre accesible del `<a>` en la web. */
internal fun cardAccessibilityText(title: String, description: String?, ctaLabel: String?): String =
    listOfNotNull(title, description, ctaLabel).filter { it.isNotEmpty() }.joinToString(", ")

/**
 * La tarjeta-enlace de la marca (`Card` con `href` o `render` en React), que lleva a otra pantalla de la app: [onClick]
 * hace la navegación. Todo el bloque es la zona de pulsación; título, descripción opcional y —con [ctaLabel]— la flecha,
 * en una columna que ocupa el ancho que le den.
 *
 * ```kotlin
 * BrandCard("Fichar", onClick = { navController.navigate("clock") }, ctaLabel = "Ir al fichaje", tone = CardTone.Primary)
 * ```
 *
 * - **[ctaLabel] manda sobre la flecha**, como en React: con él, la tarjeta pinta la flecha y suma ese texto a lo que lee
 *   TalkBack («Fichar, Ir al fichaje»); sin él, no pinta ninguna de las dos cosas.
 * - Es **un solo elemento** para TalkBack, con el rol `Button` y el texto entero como descripción.
 * - Pulsada (o bajo el puntero), la tarjeta entera pasa a `opacity.muted`; con foco de teclado/DPAD, el anillo de
 *   `link.focus-ring-*`, el del `<a>` en la web.
 */
@Composable
fun BrandCard(
    title: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    ctaLabel: String? = null,
    tone: CardTone = CardTone.Outline,
    interactionSource: MutableInteractionSource? = null,
) = BrandCardImpl(title, onClick, modifier, description, ctaLabel, tone, Role.Button, interactionSource)

/**
 * Una tarjeta que abre una dirección ([href]). Sin [external], la abre el `LocalUriHandler` del árbol, así que la app
 * puede proveer el suyo para llevarla a su propia navegación; con [external], va siempre al sistema, como el
 * `target="_blank"` de la web. Sin rol: Compose no tiene uno de enlace, y anunciarla como botón diría lo que no es.
 */
@Composable
fun BrandCard(
    title: String,
    href: String,
    modifier: Modifier = Modifier,
    external: Boolean = false,
    description: String? = null,
    ctaLabel: String? = null,
    tone: CardTone = CardTone.Outline,
) {
    val uriHandler = LocalUriHandler.current
    val context = LocalContext.current
    BrandCardImpl(
        title = title,
        onClick = {
            if (external) {
                try {
                    context.startActivity(Intent(Intent.ACTION_VIEW, href.toUri()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (_: ActivityNotFoundException) {
                    uriHandler.openUri(href)
                }
            } else {
                uriHandler.openUri(href)
            }
        },
        modifier = modifier,
        description = description,
        ctaLabel = ctaLabel,
        tone = tone,
        role = null,
        interactionSource = null,
    )
}

@Composable
private fun BrandCardImpl(
    title: String,
    onClick: () -> Unit,
    modifier: Modifier,
    description: String?,
    ctaLabel: String?,
    tone: CardTone,
    role: Role?,
    interactionSource: MutableInteractionSource?,
) {
    val source = interactionSource ?: remember { MutableInteractionSource() }
    val state = source.collectBrandInteractionState()
    val color = tone.color
    val shape = RoundedCornerShape(T.borderRadius)
    val showsArrow = ctaLabel != null
    val label = cardAccessibilityText(title, description, ctaLabel)
    // El aire bajo el título: `text.heading-space-after` (0,5 em) del paso 8, salvo si es lo último de la tarjeta.
    val titleSpace = if (description != null || showsArrow) (TX.size8.value.sp * TX.headingSpaceAfter).toScaledDp() else 0.dp

    Column(
        modifier = modifier
            .fillMaxWidth()
            .brandFocusRing(state.focusVisible, L.focusRingColor.current, L.focusRingWidth, L.focusRingOffset)
            .clickable(interactionSource = source, indication = null, role = role, onClick = onClick)
            .clearAndSetSemantics {
                contentDescription = label
                if (role != null) this.role = role
                onClick { onClick(); true }
            }
            .alpha(if (state.pressed || state.hovered) BrandOpacity.muted else BrandOpacity.full)
            .background(tone.background, shape)
            .then(if (tone == CardTone.Outline) Modifier.border(T.outlineBorderWidth, T.outlineBorderColor.current, shape) else Modifier)
            .padding(start = T.paddingInline, end = T.paddingInline, top = T.paddingBlockStart, bottom = T.paddingBlockEnd),
        verticalArrangement = Arrangement.spacedBy(T.gap),
    ) {
        // El `<h2 class="heading--size-8">` de la link-card: el peso, el interlineado y el tracking del h2 con el paso 8
        // de la escala de títulos, en la tinta del tono (la web remapea `--text-h2-color`).
        BrandBasicText(
            title,
            modifier = Modifier.padding(bottom = titleSpace),
            style = brandBaseTextStyle(TX.size8.value.sp, TX.h2FontWeight, TX.h2LineHeight, TX.h2LetterSpacing, color = color),
        )
        if (description != null) {
            BrandBasicText(
                description,
                modifier = Modifier.padding(bottom = T.descriptionMarginBlockEnd),
                style = brandBaseTextStyle(T.descriptionFontSize, TX.fontWeight, TX.lineHeight, color = color),
            )
        }
        if (showsArrow) BrandCardArrow(color)
    }
}

/**
 * `arrow.width-lg` es `clamp(72px, 9.375vw, 144px)`: CSS puro, que no sale a nativo. En una pantalla de móvil la web se
 * queda en el mínimo, 72 px, y ese es el valor que se copia (anotado en la ficha de paridad).
 */
internal val CardArrowWidth: Dp = 72.dp

/** La flecha de la link-card: el `Arrow size="lg"` de React (`viewBox="-0.5 5.5 27 13"`, trazo de 1 px que no escala). */
@Composable
private fun BrandCardArrow(color: Color) {
    Canvas(Modifier.size(CardArrowWidth, CardArrowWidth * 13f / 27f)) {
        // `M0 12 H26 M20 6 L26 12 L20 18` en el `viewBox` (-0,5; 5,5; 27; 13).
        fun point(x: Float, y: Float) = Offset((x + 0.5f) / 27f * size.width, (y - 5.5f) / 13f * size.height)
        val path = Path().apply {
            point(0f, 12f).let { moveTo(it.x, it.y) }
            point(26f, 12f).let { lineTo(it.x, it.y) }
            point(20f, 6f).let { moveTo(it.x, it.y) }
            point(26f, 12f).let { lineTo(it.x, it.y) }
            point(20f, 18f).let { lineTo(it.x, it.y) }
        }
        drawPath(path, color, style = Stroke(width = BrandBorderWidth.default.toPx(), cap = StrokeCap.Butt, join = StrokeJoin.Miter))
    }
}
