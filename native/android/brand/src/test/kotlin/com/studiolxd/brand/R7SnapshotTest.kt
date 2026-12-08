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
import androidx.compose.foundation.layout.fillMaxWidth
import com.studiolxd.brand.components.card.BrandCard
import com.studiolxd.brand.components.card.CardPreviewContent
import com.studiolxd.brand.components.card.CardTone
import com.studiolxd.brand.components.clockwidget.ClockWidgetDayState
import com.studiolxd.brand.components.clockwidget.ClockWidgetInProgressPreviewContent
import com.studiolxd.brand.components.clockwidget.PreviewClockInterruptionWidget
import com.studiolxd.brand.components.clockwidget.PreviewClockPausedWidget
import com.studiolxd.brand.components.clockwidget.PreviewClockWaitingWidget
import com.studiolxd.brand.components.clockwidget.ClockWidgetPreviewContent
import com.studiolxd.brand.components.clockwidget.PreviewClockClosed
import com.studiolxd.brand.components.clockwidget.PreviewClockFooter
import com.studiolxd.brand.components.clockwidget.PreviewClockFullDay
import com.studiolxd.brand.components.clockwidget.PreviewClockOpen
import com.studiolxd.brand.components.clockwidget.PreviewClockWidget
import com.studiolxd.brand.components.clockwidget.PreviewClockWithoutTitleWidget
import com.studiolxd.brand.components.clockwidget.PreviewClockBeforeActionsWidget
import com.studiolxd.brand.components.link.BrandLink
import com.studiolxd.brand.components.link.LinkIconPosition
import com.studiolxd.brand.components.link.LinkPreviewContent
import com.studiolxd.brand.components.link.LinkTone
import com.studiolxd.brand.components.logo.BrandLogo
import com.studiolxd.brand.components.logo.LogoPreviewContent
import com.studiolxd.brand.components.logo.LogoSize
import com.studiolxd.brand.icon.BrandIconName
import com.studiolxd.brand.tokens.BrandSpacing
import org.junit.Rule
import org.junit.Test

/** El widget a 28 rem (448 dp), el `maxInlineSize` del decorador de las stories. */
@Composable
private fun Story(content: @Composable () -> Unit) = Box(Modifier.width(448.dp)) { content() }

/**
 * Capturas de R7 (ClockWidget, Logo, Link y Card), en claro y oscuro. Las `…LikeStory` son además las parejas con Storybook
 * (`native/android/Comparisons/`): el mismo lienzo que la captura de React (480 de ancho, 16 dp de margen).
 */
class R7SnapshotTest {
    @get:Rule
    val paparazzi = brandPaparazzi(420, 2800)

    @Test
    fun clockWidgetVariants() = paparazzi.brandSnapshots { ClockWidgetPreviewContent() }

    @Test
    fun clockWidgetNotClockedInLikeStory() = paparazzi.brandComparison("sin-fichar", 480, 211) { Story { PreviewClockWidget(emptyList()) } }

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

    /** Sin etiqueta bajo la cifra y sin la tabla: la pantalla de fichaje de un móvil. */
    @Test
    fun clockWidgetLabelHiddenLikeStory() = paparazzi.brandComparison("sin-etiqueta", 480, R7Heights.CLOCK_LABEL_HIDDEN) {
        Story { PreviewClockWidget(PreviewClockOpen, showEntries = false, elapsedLabelHidden = true) }
    }

    /** El botón de fichar a todo el ancho, antes del primer fichaje. */
    @Test
    fun clockWidgetBlockActionsLikeStory() = paparazzi.brandComparison("boton-ancho-completo", 480, R7Heights.CLOCK_BLOCK_ACTIONS) {
        Story { PreviewClockWidget(emptyList(), blockActions = true) }
    }

    /** Lo que está en curso: la interrupción de la desconexión, la pausa y la espera. */
    @Test
    fun clockWidgetInProgressVariants() = paparazzi.brandSnapshots { ClockWidgetInProgressPreviewContent() }

    @Test
    fun clockWidgetInterruptionLikeStory() = paparazzi.brandComparison("interrupcion", 480, R7Heights.CLOCK_INTERRUPTION) {
        Story { PreviewClockInterruptionWidget() }
    }

    @Test
    fun clockWidgetPausedLikeStory() = paparazzi.brandComparison("en-pausa", 480, R7Heights.CLOCK_PAUSED) { Story { PreviewClockPausedWidget() } }

    @Test
    fun clockWidgetWaitingLikeStory() = paparazzi.brandComparison("en-espera", 480, R7Heights.CLOCK_WAITING) { Story { PreviewClockWaitingWidget() } }

    @Test
    fun clockWidgetWithoutTitleLikeStory() = paparazzi.brandComparison("sin-titulo", 480, R7Heights.CLOCK_WITHOUT_TITLE) {
        Story { PreviewClockWithoutTitleWidget() }
    }

    /** La modalidad, encima de «Fichar entrada» (`beforeActions`); el enlace al histórico, en el pie. */
    @Test
    fun clockWidgetBeforeActionsLikeStory() = paparazzi.brandComparison("con-modalidad", 480, R7Heights.CLOCK_BEFORE_ACTIONS) {
        Story { PreviewClockBeforeActionsWidget() }
    }

    @Test
    fun logoVariants() = paparazzi.brandComparison("logo", 420, 600) { LogoPreviewContent() }

    @Test
    fun logoDefaultLikeStory() = paparazzi.brandComparison("logo-por-defecto", 480, 72) { BrandLogo() }

    @Test
    fun logoSizesLikeStory() = paparazzi.brandComparison("logo-tallas", 480, 431) {
        Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
                BrandLogo(size = LogoSize.Sm); BrandLogo(size = LogoSize.Md)
            }
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s6)) {
                BrandLogo(size = LogoSize.Lg); BrandLogo(size = LogoSize.Xl)
            }
            BrandLogo(size = LogoSize.Xl2)
            BrandLogo(size = LogoSize.Xl3)
        }
    }

    @Test
    fun linkVariants() = paparazzi.brandComparison("link", 420, 300) { LinkPreviewContent() }

    @Test
    fun linkDefaultLikeStory() = paparazzi.brandComparison("link-por-defecto", 480, 56) { BrandLink("Ver proyectos", onClick = {}) }

    @Test
    fun linkWithIconLikeStory() = paparazzi.brandComparison("link-con-icono", 480, 60) {
        Row(horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s5)) {
            BrandLink("Volver a iniciar sesión", onClick = {}, icon = BrandIconName.ArrowLeft)
            BrandLink("Siguiente", onClick = {}, icon = BrandIconName.Arrow, iconPosition = LinkIconPosition.End)
        }
    }

    /** Los tres tonos; cada enlace se encoge y parte en líneas como los `flex` de la story. */
    @Test
    fun linkTonesLikeStory() = paparazzi.brandComparison("link-tonos", 480, 84) {
        Row(horizontalArrangement = Arrangement.spacedBy(BrandSpacing.s5)) {
            BrandLink("¿Olvidaste tu contraseña?", onClick = {}, modifier = Modifier.weight(1f, fill = false))
            BrandLink("Aviso legal", onClick = {}, tone = LinkTone.Ink, modifier = Modifier.weight(1f, fill = false))
            BrandLink("Descubre las novedades", onClick = {}, tone = LinkTone.Accent1, modifier = Modifier.weight(1f, fill = false))
        }
    }

    @Test
    fun cardVariants() = paparazzi.brandComparison("card", 420, 2400) { CardPreviewContent() }

    @Test
    fun cardPrimaryLikeStory() = paparazzi.brandComparison("card-primary", 480, R7Heights.CARD_PRIMARY) {
        Story {
            BrandCard(
                "Diseño instruccional", onClick = {}, modifier = Modifier.fillMaxWidth(),
                description = "Creamos experiencias de aprendizaje efectivas y atractivas centradas en el usuario.",
                ctaLabel = "Ver más sobre diseño instruccional", tone = CardTone.Primary,
            )
        }
    }

    @Test
    fun cardOutlineLikeStory() = paparazzi.brandComparison("card-outline", 480, R7Heights.CARD_OUTLINE) {
        Story {
            BrandCard(
                "Plataformas LMS", onClick = {},
                description = "Desarrollamos plataformas de aprendizaje adaptadas a tu identidad visual.",
                ctaLabel = "Ver más sobre plataformas LMS",
            )
        }
    }

    @Test
    fun cardAccent2LikeStory() = paparazzi.brandComparison("card-accent-2", 480, R7Heights.CARD_ACCENT_2) {
        Story {
            BrandCard(
                "Plataformas elearning", onClick = {},
                description = "Desarrollamos plataformas elearning adaptadas a tu identidad visual y centradas en las personas usuarias para lograr una experiencia de aprendizaje gratificante.",
                ctaLabel = "Ver más sobre plataformas elearning", tone = CardTone.Accent2,
            )
        }
    }

    /** El menú de la app: solo título y flecha. */
    @Test
    fun cardTitleOnlyLikeStory() = paparazzi.brandComparison("card-solo-titulo", 480, R7Heights.CARD_TITLE_ONLY) {
        Story { BrandCard("Fichar", onClick = {}, ctaLabel = "Ir al fichaje", tone = CardTone.Primary) }
    }
}

/** El alto de cada lienzo de pareja: el de la captura de React de su story (a @1x), el mismo que usa SwiftUI. */
private object R7Heights {
    const val CLOCK_LABEL_HIDDEN = 215
    const val CLOCK_BLOCK_ACTIONS = 211
    const val CLOCK_INTERRUPTION = 356
    const val CLOCK_PAUSED = 404
    const val CLOCK_WAITING = 433
    const val CLOCK_WITHOUT_TITLE = 183
    const val CLOCK_BEFORE_ACTIONS = 344
    const val CARD_PRIMARY = 290
    const val CARD_OUTLINE = 292
    const val CARD_ACCENT_2 = 350
    const val CARD_TITLE_ONLY = 170
}
