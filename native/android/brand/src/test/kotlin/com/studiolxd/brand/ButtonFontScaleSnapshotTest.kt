package com.studiolxd.brand

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import com.studiolxd.brand.components.button.BrandButton
import com.studiolxd.brand.components.button.ButtonSize
import com.studiolxd.brand.components.button.ButtonVariant
import com.studiolxd.brand.tokens.BrandSpacing
import org.junit.Rule
import org.junit.Test

/**
 * `Button` con la escala de fuente de accesibilidad, en el ancho de un teléfono pequeño (360 dp, con 16 dp de margen):
 * la etiqueta de un botón `block` pasa a varias líneas, centrada, y el botón crece en alto; no se corta en «Iniciar…».
 * A 1,3 (la talla «máxima» de los ajustes anteriores a Android 14) y a 2 (la mayor de Android 14).
 */
class ButtonFontScaleSnapshotTest {
    @get:Rule
    val paparazzi = brandPaparazzi(360, 360)

    private fun atScale(name: String, fontScale: Float) = paparazzi.brandSnapshots(name) {
        val density = LocalDensity.current
        CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale)) {
            Column(Modifier.padding(BrandSpacing.s4), verticalArrangement = Arrangement.spacedBy(BrandSpacing.s4)) {
                BrandButton("Iniciar sesión", onClick = {}, size = ButtonSize.Lg, block = true)
                BrandButton("Crear una cuenta nueva", onClick = {}, variant = ButtonVariant.Outline, size = ButtonSize.Lg, block = true)
            }
        }
    }

    @Test
    fun fontScale130() = atScale("escala-130", 1.3f)

    @Test
    fun fontScale200() = atScale("escala-200", 2f)
}
