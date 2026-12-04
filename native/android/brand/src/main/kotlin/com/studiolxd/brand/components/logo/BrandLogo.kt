package com.studiolxd.brand.components.logo

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.unit.Dp
import com.studiolxd.brand.tokens.BrandLogoTokens as T

/**
 * `Logo` `size`: el alto del logotipo. `3xl` es el protagonista de la pantalla de entrada de una app. `2xl` y `3xl` no
 * son identificadores de Kotlin: los casos son `Xl2` y `Xl3`, con `value = "2xl"` y `"3xl"`.
 */
enum class LogoSize(val value: String) {
    Sm("sm"),
    Md("md"),
    Lg("lg"),
    Xl("xl"),
    Xl2("2xl"),
    Xl3("3xl"),
    ;

    /** El alto, del token `logo.height-<talla>`. */
    internal val height: Dp
        get() = when (this) {
            Sm -> T.heightSm
            Md -> T.heightMd
            Lg -> T.heightLg
            Xl -> T.heightXl
            Xl2 -> T.height2xl
            Xl3 -> T.height3xl
        }
}

/** Los trazados del logotipo, ya leídos, en el sistema de coordenadas del `viewBox` de React. */
internal fun brandLogoPath(): Path = Path().apply {
    BrandLogoData.paths.forEach { addPath(PathParser().parsePathString(it).toPath()) }
}

/**
 * El logotipo de Studio LXD (`Logo` de React): el mismo dibujo, con la tinta de la superficie (`logo.color`, que en
 * oscuro pasa a claro) y el alto de una talla de componente.
 *
 * ```kotlin
 * BrandLogo()                                   // Md: 40 dp de alto
 * BrandLogo(size = LogoSize.Xl2)                // la cabecera del sitio
 * BrandLogo(size = LogoSize.Xl3)                // el protagonista de la pantalla de entrada de una app
 * BrandLogo(contentDescription = "Studio LXD")  // cuando el logotipo es lo único que nombra la pantalla
 * ```
 *
 * Es **decorativo** por defecto, como en React (`aria-hidden`); con [contentDescription] es una imagen con nombre para
 * TalkBack. El alto no crece con la escala de fuente: es una talla de componente, igual que en la web.
 */
@Composable
fun BrandLogo(
    modifier: Modifier = Modifier,
    size: LogoSize = LogoSize.Md,
    contentDescription: String? = null,
) {
    val color = T.color.current
    val path = remember { brandLogoPath() }
    val height = size.height
    Box(
        modifier
            .size(width = height * (BrandLogoData.WIDTH / BrandLogoData.HEIGHT), height = height)
            .clearAndSetSemantics {
                if (contentDescription != null) {
                    this.contentDescription = contentDescription
                    role = Role.Image
                }
            }
            .drawWithCache {
                val factor = this.size.height / BrandLogoData.HEIGHT
                onDrawBehind { scale(factor, factor, pivot = androidx.compose.ui.geometry.Offset.Zero) { drawPath(path, color) } }
            },
    )
}
