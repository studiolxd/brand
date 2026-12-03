package com.studiolxd.brand.components.link

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import com.studiolxd.brand.icon.BrandIconName
import com.studiolxd.brand.support.BrandPreviewSurface
import com.studiolxd.brand.tokens.BrandSpacing

@Composable
internal fun LinkPreviewContent() {
    Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s4)) {
        BrandLink("Ver proyectos", onClick = {})
        BrandLink("Aviso legal", onClick = {}, tone = LinkTone.Ink)
        BrandLink("Descubre las novedades", onClick = {}, tone = LinkTone.Accent1)
        BrandLink("Volver a iniciar sesión", onClick = {}, icon = BrandIconName.ArrowLeft)
        BrandLink("Siguiente", onClick = {}, icon = BrandIconName.Arrow, iconPosition = LinkIconPosition.End)
    }
}

@Preview(name = "Link — claro", showBackground = true, widthDp = 420, heightDp = 300)
@Composable
internal fun LinkPreviewLight() = BrandPreviewSurface(dark = false) { LinkPreviewContent() }

@Preview(name = "Link — oscuro", showBackground = true, widthDp = 420, heightDp = 300)
@Composable
internal fun LinkPreviewDark() = BrandPreviewSurface(dark = true) { LinkPreviewContent() }
