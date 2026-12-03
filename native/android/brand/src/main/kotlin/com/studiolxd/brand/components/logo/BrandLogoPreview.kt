package com.studiolxd.brand.components.logo

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import com.studiolxd.brand.support.BrandPreviewSurface
import com.studiolxd.brand.tokens.BrandSpacing

@Composable
internal fun LogoPreviewContent() {
    Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
        LogoSize.entries.forEach { BrandLogo(size = it) }
    }
}

@Preview(name = "Logo — claro", showBackground = true, widthDp = 420, heightDp = 420)
@Composable
internal fun LogoPreviewLight() = BrandPreviewSurface(dark = false) { LogoPreviewContent() }

@Preview(name = "Logo — oscuro", showBackground = true, widthDp = 420, heightDp = 420)
@Composable
internal fun LogoPreviewDark() = BrandPreviewSurface(dark = true) { LogoPreviewContent() }
