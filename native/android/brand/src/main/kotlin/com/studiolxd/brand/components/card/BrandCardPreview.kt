package com.studiolxd.brand.components.card

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import com.studiolxd.brand.support.BrandPreviewSurface
import com.studiolxd.brand.tokens.BrandSpacing

@Composable
internal fun CardPreviewContent() {
    Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s5)) {
        BrandCard("Fichar", onClick = {}, ctaLabel = "Ir al fichaje", tone = CardTone.Primary)
        BrandCard(
            "Plataformas LMS", onClick = {},
            description = "Desarrollamos plataformas de aprendizaje adaptadas a tu identidad visual.",
            ctaLabel = "Ver más sobre plataformas LMS",
        )
        listOf(CardTone.Accent1, CardTone.Accent2, CardTone.Support1, CardTone.Support2).forEach { tone ->
            BrandCard("Contenidos elearning", onClick = {}, description = "Diseñamos contenidos multimedia interactivos.", ctaLabel = "Ver más", tone = tone)
        }
        BrandCard("Catálogo", onClick = {}, description = "Sin `ctaLabel`: ni flecha ni llamada.")
        BrandCard("Studio LXD", href = "https://studiolxd.com", external = true, ctaLabel = "Abrir la web")
    }
}

@Preview(name = "Card — claro", showBackground = true, widthDp = 420, heightDp = 2400)
@Composable
internal fun CardPreviewLight() = BrandPreviewSurface(dark = false) { CardPreviewContent() }

@Preview(name = "Card — oscuro", showBackground = true, widthDp = 420, heightDp = 2400)
@Composable
internal fun CardPreviewDark() = BrandPreviewSurface(dark = true) { CardPreviewContent() }
