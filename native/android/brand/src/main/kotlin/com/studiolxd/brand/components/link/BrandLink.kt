package com.studiolxd.brand.components.link

import android.content.ActivityNotFoundException
import android.content.Intent
import androidx.core.net.toUri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.unit.Dp
import com.studiolxd.brand.BrandTheme
import com.studiolxd.brand.icon.BrandIcon
import com.studiolxd.brand.icon.BrandIconName
import com.studiolxd.brand.icon.BrandIconSize
import com.studiolxd.brand.support.BrandBasicText
import com.studiolxd.brand.support.BrandTextUnderline
import com.studiolxd.brand.support.LocalBrandTextStyle
import com.studiolxd.brand.support.ProvideBrandContent
import com.studiolxd.brand.support.ProvideBrandTextUnderline
import com.studiolxd.brand.support.brandBaseTextStyle
import com.studiolxd.brand.support.brandFocusRing
import com.studiolxd.brand.support.collectBrandInteractionState
import com.studiolxd.brand.tokens.BrandLinkTokens as T
import com.studiolxd.brand.tokens.BrandTextTokens

/**
 * `Link` `tone`. [Accent] (por defecto): el enlace de texto y de acción, prusia en claro y amarillo en oscuro. [Ink]: el
 * enlace utilitario (legal, volver), con la tinta de la superficie. [Accent1]: la lavanda, solo en superficie oscura (en
 * claro no contrasta y cae al tono por defecto, como en React).
 */
enum class LinkTone(val value: String) {
    Accent("accent"),
    Ink("ink"),
    Accent1("accent-1"),
}

/** `Link` `iconPosition`: el icono delante del texto ([Start], por defecto) o detrás. */
enum class LinkIconPosition(val value: String) {
    Start("start"),
    End("end"),
}

/** El color y el grosor de la línea de un tono, en reposo o bajo el puntero / el dedo (`:hover` de la web). */
internal fun linkColors(tone: LinkTone, active: Boolean, dark: Boolean): Pair<Color, Dp> = when (tone) {
    LinkTone.Accent -> (if (active) T.hoverColor else T.color).value(dark) to
        (if (active) T.hoverUnderlineWidth else T.underlineWidth)
    LinkTone.Ink -> T.inkColor.value(dark) to
        (if (active) T.inkHoverUnderlineWidth else T.inkUnderlineWidth)
    LinkTone.Accent1 -> (if (active) T.accent1HoverColor else T.accent1Color).value(dark) to
        (if (active) T.accent1HoverUnderlineWidth else T.accent1UnderlineWidth)
}

/**
 * Un enlace de la marca, con las mismas props que el `Link` de React, que lleva a otra pantalla de la app: [onClick] hace
 * la navegación.
 *
 * ```kotlin
 * BrandLink("Ver historial", onClick = { navController.navigate("history") }, icon = BrandIconName.Arrow, iconPosition = LinkIconPosition.End)
 * ```
 *
 * Texto con el cuerpo de la marca, el color del tono y el subrayado de la web (D64) en reposo, que desaparece bajo el
 * puntero o el dedo. El icono mide el texto (`size = Text`, `1em`) y es decorativo: el texto ya lo dice.
 */
@Composable
fun BrandLink(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tone: LinkTone = LinkTone.Accent,
    icon: BrandIconName? = null,
    iconPosition: LinkIconPosition = LinkIconPosition.Start,
    interactionSource: MutableInteractionSource? = null,
) {
    val source = interactionSource ?: remember { MutableInteractionSource() }
    val state = source.collectBrandInteractionState()
    val (color, underlineWidth) = linkColors(tone, state.pressed || state.hovered, BrandTheme.isDark)
    val textStyle = brandBaseTextStyle(BrandTextTokens.fontSize, BrandTextTokens.fontWeight, BrandTextTokens.lineHeight, color = color)
    // El subrayado es `text-decoration` (D64): lo pinta el texto y no el icono, a la distancia del token bajo los
    // descendentes; el padding de abajo reserva su hueco, como el `padding-block-end` de la web.
    val underline = if (underlineWidth.value > 0f) BrandTextUnderline(underlineWidth, T.underlineOffset, color) else null

    Row(
        modifier = modifier
            .brandFocusRing(state.focusVisible, T.focusRingColor.current, T.focusRingWidth, T.focusRingOffset)
            // Sin `role`: Compose no tiene uno de enlace, y anunciarlo como botón diría lo que no es.
            .clickable(interactionSource = source, indication = null, onClick = onClick)
            .padding(bottom = T.underlineOffset),
        horizontalArrangement = Arrangement.spacedBy(T.iconGap),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        ProvideBrandContent(color, textStyle) {
            if (icon != null && iconPosition == LinkIconPosition.Start) BrandIcon(icon, size = BrandIconSize.Text)
            ProvideBrandTextUnderline(underline) {
                BrandBasicText(text, style = LocalBrandTextStyle.current)
            }
            if (icon != null && iconPosition == LinkIconPosition.End) BrandIcon(icon, size = BrandIconSize.Text)
        }
    }
}

/**
 * Un enlace a una dirección ([href]). Sin [external], la abre el `LocalUriHandler` del árbol, así que la app puede
 * proveer el suyo para llevarla a su propia navegación; con [external], va siempre al sistema (el navegador o la app que
 * la abra), como el `target="_blank"` de la web.
 */
@Composable
fun BrandLink(
    text: String,
    href: String,
    modifier: Modifier = Modifier,
    external: Boolean = false,
    tone: LinkTone = LinkTone.Accent,
    icon: BrandIconName? = null,
    iconPosition: LinkIconPosition = LinkIconPosition.Start,
) {
    val uriHandler = LocalUriHandler.current
    val context = LocalContext.current
    BrandLink(
        text = text,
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
        tone = tone,
        icon = icon,
        iconPosition = iconPosition,
    )
}
