package com.studiolxd.brand

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.studiolxd.brand.components.clockwidget.ClockWidgetDayState
import com.studiolxd.brand.components.clockwidget.ClockWidgetPreviewContent
import com.studiolxd.brand.components.clockwidget.PreviewClockClosed
import com.studiolxd.brand.components.clockwidget.PreviewClockFooter
import com.studiolxd.brand.components.clockwidget.PreviewClockFullDay
import com.studiolxd.brand.components.clockwidget.PreviewClockOpen
import com.studiolxd.brand.components.clockwidget.PreviewClockWidget
import com.studiolxd.brand.components.logo.BrandLogo
import com.studiolxd.brand.components.logo.LogoPreviewContent
import com.studiolxd.brand.components.logo.LogoSize
import com.studiolxd.brand.tokens.BrandSpacing
import org.junit.Rule
import org.junit.Test

/** El widget a 28 rem (448 dp), el `maxInlineSize` del decorador de las stories. */
@Composable
private fun Story(content: @Composable () -> Unit) = Box(Modifier.width(448.dp)) { content() }

/**
 * Capturas de R7 (ClockWidget y Logo), en claro y oscuro. Las `…LikeStory` son además las parejas con Storybook
 * (`native/android/Comparisons/`): el mismo lienzo que la captura de React (480 de ancho, 16 dp de margen).
 */
class R7SnapshotTest {
    @get:Rule
    val paparazzi = brandPaparazzi(420, 2200)

    @Test
    fun clockWidgetVariants() = paparazzi.brandSnapshots { ClockWidgetPreviewContent() }

    @Test
    fun clockWidgetNotClockedInLikeStory() = paparazzi.brandComparison("sin-fichar", 480, 240) { Story { PreviewClockWidget(emptyList()) } }

    @Test
    fun clockWidgetOpenShiftLikeStory() = paparazzi.brandComparison("turno-abierto", 480, 408) { Story { PreviewClockWidget(PreviewClockOpen) } }

    @Test
    fun clockWidgetClosedDayLikeStory() = paparazzi.brandComparison("jornada-cerrada", 480, 446) { Story { PreviewClockWidget(PreviewClockFullDay) } }

    @Test
    fun clockWidgetWithFooterLikeStory() = paparazzi.brandComparison("con-pie", 480, 379) {
        Story { PreviewClockWidget(PreviewClockClosed, footer = { PreviewClockFooter() }) }
    }

    @Test
    fun clockWidgetVacationLikeStory() = paparazzi.brandComparison("vacaciones", 480, 133) {
        Story { PreviewClockWidget(emptyList(), dayState = ClockWidgetDayState.Vacation) }
    }

    @Test
    fun clockWidgetErrorLikeStory() = paparazzi.brandComparison("error", 480, 482) {
        Story { PreviewClockWidget(PreviewClockOpen, error = "No se pudo registrar la salida: vuelve a intentarlo.") }
    }

    @Test
    fun clockWidgetPendingLikeStory() = paparazzi.brandComparison("fichando", 480, 408) { Story { PreviewClockWidget(PreviewClockOpen, pending = true) } }

    @Test
    fun logoVariants() = paparazzi.brandComparison("logo", 420, 420) { LogoPreviewContent() }

    @Test
    fun logoDefaultLikeStory() = paparazzi.brandComparison("logo-por-defecto", 480, 72) { BrandLogo() }

    @Test
    fun logoSizesLikeStory() = paparazzi.brandComparison("logo-tallas", 480, 285) {
        Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
                BrandLogo(size = LogoSize.Sm); BrandLogo(size = LogoSize.Md)
            }
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
                BrandLogo(size = LogoSize.Lg); BrandLogo(size = LogoSize.Xl)
            }
            BrandLogo(size = LogoSize.Xl2)
        }
    }
}
