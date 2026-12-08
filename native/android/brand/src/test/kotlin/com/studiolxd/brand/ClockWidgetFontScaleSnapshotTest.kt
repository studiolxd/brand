package com.studiolxd.brand

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import com.studiolxd.brand.components.clockwidget.BrandClockWidget
import com.studiolxd.brand.components.clockwidget.ClockEntry
import com.studiolxd.brand.components.clockwidget.PreviewClockOpen
import com.studiolxd.brand.components.clockwidget.PreviewClockWidget
import com.studiolxd.brand.tokens.BrandSpacing
import java.time.Instant
import java.time.ZoneOffset
import org.junit.Rule
import org.junit.Test

/** El contenido con la escala de fuente dada, como la del sistema. */
@Composable
private fun AtScale(fontScale: Float, content: @Composable () -> Unit) {
    val density = LocalDensity.current
    CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), content = content)
}

/**
 * `ClockWidget` con la escala de fuente de accesibilidad: los tramos dejan la tabla y se apilan, un bloque por tramo, y
 * ni las horas ni «en curso» se parten por dentro. El total, igual. Por debajo de 1,3 no cambia nada: lo dicen las
 * capturas de siempre de `R7SnapshotTest`, que no se regraban.
 */
class ClockWidgetFontScaleSnapshotTest {
    @get:Rule
    val paparazzi = brandPaparazzi(360, ClockWidgetFontScaleHeights.SCALE_200)

    private val at = { h: Int, m: Int -> Instant.parse("2026-03-15T00:00:00Z").plusSeconds(h * 3600L + m * 60L) }

    /**
     * Un tramo cerrado y otro abierto en un teléfono pequeño (360 dp, 16 dp de margen) con la escala más grande de
     * Android 14 (2): la pareja de la captura de iOS en un iPhone SE con AX5.
     */
    @Test
    fun largestFontScaleOnASmallPhone() = paparazzi.brandSnapshots("escala-200") {
        AtScale(2f) {
            Box(Modifier.padding(BrandSpacing.s4)) {
                BrandClockWidget(
                    entries = listOf(ClockEntry("1", at(8, 0), at(9, 30)), ClockEntry("2", at(9, 45))),
                    date = "domingo, 15 de marzo", onClockOut = {}, now = at(10, 0), timeZone = ZoneOffset.UTC,
                    blockActions = true,
                )
            }
        }
    }

    /**
     * La pareja de la story `Texto grande` de React (un contenedor estrecho, 15 rem = 240 dp): el mismo contenido, con los
     * tramos apilados por la escala 1,3 —en nativo el contenedor no decide, decide la letra—.
     */
    @Test
    fun largeTextLikeStory() = paparazzi.brandComparison("texto-grande", 272, ClockWidgetFontScaleHeights.LARGE_TEXT) {
        AtScale(1.3f) { Box(Modifier.width(240.dp)) { PreviewClockWidget(PreviewClockOpen) } }
    }
}

/** El alto de los lienzos: el widget entero, con la letra grande. */
internal object ClockWidgetFontScaleHeights {
    const val SCALE_200 = 640
    const val LARGE_TEXT = 500
}
