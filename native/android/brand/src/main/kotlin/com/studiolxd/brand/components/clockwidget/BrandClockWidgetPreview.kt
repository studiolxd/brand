package com.studiolxd.brand.components.clockwidget

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.tooling.preview.Preview
import com.studiolxd.brand.components.button.BrandButton
import com.studiolxd.brand.components.button.ButtonTone
import com.studiolxd.brand.components.button.ButtonVariant
import com.studiolxd.brand.components.link.BrandLink
import com.studiolxd.brand.components.link.LinkTone
import com.studiolxd.brand.components.selectfield.BrandSelectEntry
import com.studiolxd.brand.components.selectfield.BrandSelectField
import com.studiolxd.brand.support.BrandPreviewSurface
import com.studiolxd.brand.tokens.BrandSpacing
import java.time.Instant
import java.time.ZoneOffset

/** El «hoy» del catálogo de Storybook (`STORY_TODAY`): 15 de marzo de 2026, 10:00 UTC. */
internal fun previewClockAt(hour: Int, minute: Int): Instant = Instant.parse("2026-03-15T00:00:00Z").plusSeconds(hour * 3600L + minute * 60L)
internal val PreviewClockNow: Instant = previewClockAt(10, 0)
internal const val PreviewClockDay = "domingo, 15 de marzo"
internal val PreviewClockZone: ZoneOffset = ZoneOffset.UTC
internal val PreviewClockClosed = listOf(ClockEntry("1", previewClockAt(8, 2), previewClockAt(9, 30)))
internal val PreviewClockOpen = PreviewClockClosed + ClockEntry("2", previewClockAt(9, 45))
internal val PreviewClockFullDay = listOf(
    ClockEntry("1", previewClockAt(8, 2), previewClockAt(9, 30)),
    ClockEntry("2", previewClockAt(9, 45), previewClockAt(11, 58)),
    ClockEntry("3", previewClockAt(12, 40), previewClockAt(15, 5)),
)

/** Fuera de la jornada: el tramo de la interrupción de la desconexión, abierto. */
internal val PreviewClockInterruption = listOf(ClockEntry("i", previewClockAt(9, 26)))

/** La jornada, parada en la pausa: lo trabajado hasta ahora. */
internal val PreviewClockBeforeBreak = listOf(ClockEntry("1", previewClockAt(7, 30), previewClockAt(10, 0)))

/** Un widget con los datos de las stories y el reloj congelado. */
@Composable
internal fun PreviewClockWidget(
    entries: List<ClockEntry>,
    dayState: ClockWidgetDayState = ClockWidgetDayState.Working,
    pending: Boolean = false,
    error: String? = null,
    showEntries: Boolean = true,
    elapsedLabelHidden: Boolean = false,
    blockActions: Boolean = false,
    statusLabel: String? = null,
    statusTone: ClockWidgetStatusTone? = null,
    primaryAction: ClockWidgetPrimaryAction? = null,
    footer: (@Composable () -> Unit)? = null,
) = BrandClockWidget(
    entries = entries, date = PreviewClockDay, dayState = dayState, onClockIn = {}, onClockOut = {}, pending = pending,
    error = error, now = PreviewClockNow, timeZone = PreviewClockZone, showEntries = showEntries,
    elapsedLabelHidden = elapsedLabelHidden, blockActions = blockActions, statusLabel = statusLabel, statusTone = statusTone,
    primaryAction = primaryAction, footer = footer,
)

/** Las stories de lo que está en curso: `Interrupción de la desconexión`, `En pausa` y `En espera`. */
@Composable
internal fun PreviewClockInterruptionWidget() = PreviewClockWidget(
    PreviewClockInterruption, dayState = ClockWidgetDayState.NonWorking, blockActions = true,
    statusLabel = "Interrupción de la desconexión", primaryAction = ClockWidgetPrimaryAction("Terminar la interrupción", onAction = {}),
)

@Composable
internal fun PreviewClockPausedWidget() = PreviewClockWidget(
    PreviewClockBeforeBreak, blockActions = true, statusLabel = "En pausa", statusTone = ClockWidgetStatusTone.Active,
    primaryAction = ClockWidgetPrimaryAction("Reanudar la jornada", onAction = {}),
    footer = { BrandButton("Fichar salida", onClick = {}, variant = ButtonVariant.Text, destructive = true) },
)

@Composable
internal fun PreviewClockWaitingWidget() = PreviewClockWidget(PreviewClockOpen, blockActions = true, statusLabel = "En espera")

@Composable
internal fun ClockWidgetInProgressPreviewContent() {
    Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s7)) {
        PreviewClockInterruptionWidget()
        PreviewClockPausedWidget()
        PreviewClockWaitingWidget()
    }
}

/** Una interrupción de la desconexión ya terminada. */
internal val PreviewClockFinishedInterruption = listOf(ClockEntry("i", previewClockAt(9, 26), previewClockAt(9, 58)))

/**
 * La story `Sin título`: la pantalla de fichaje del móvil pone su título («Fichar») y, en un día no laborable, su
 * `BrandEmptyState` encima; el widget, debajo, sin título ni acciones, solo da la cifra y la interrupción ya terminada.
 */
@Composable
internal fun PreviewClockWithoutTitleWidget() = BrandClockWidget(
    entries = PreviewClockFinishedInterruption, now = PreviewClockNow, timeZone = PreviewClockZone, showTitle = false,
)

@Preview(name = "ClockWidget — sin título, claro", showBackground = true, widthDp = 420, heightDp = 400)
@Composable
internal fun ClockWidgetWithoutTitlePreviewLight() = BrandPreviewSurface(dark = false) { PreviewClockWithoutTitleWidget() }

@Preview(name = "ClockWidget — sin título, oscuro", showBackground = true, widthDp = 420, heightDp = 400)
@Composable
internal fun ClockWidgetWithoutTitlePreviewDark() = BrandPreviewSurface(dark = true) { PreviewClockWithoutTitleWidget() }

/** Las modalidades de la story `Fichar entrada con modalidad`. */
internal val PreviewClockModes = listOf(BrandSelectEntry.option("presencial", "Presencial"), BrandSelectEntry.option("remota", "A distancia"))

/**
 * La story `Fichar entrada con modalidad`: la modalidad se elige **antes** de fichar, así que va encima del botón
 * (`beforeActions`); el enlace al histórico, que se mira después, en el pie.
 */
@Composable
internal fun PreviewClockBeforeActionsWidget() {
    var mode by remember { mutableStateOf("presencial") }
    BrandClockWidget(
        entries = emptyList(), date = PreviewClockDay, onClockIn = {}, onClockOut = {}, now = PreviewClockNow,
        timeZone = PreviewClockZone, blockActions = true,
        beforeActions = { BrandSelectField("Modalidad", mode, { mode = it }, PreviewClockModes) },
        footer = { BrandLink("Ver mis fichajes", onClick = {}, tone = LinkTone.Ink) },
    )
}

@Preview(name = "ClockWidget — fichar entrada con modalidad, claro", showBackground = true, widthDp = 420, heightDp = 400)
@Composable
internal fun ClockWidgetBeforeActionsPreviewLight() = BrandPreviewSurface(dark = false) { PreviewClockBeforeActionsWidget() }

@Preview(name = "ClockWidget — fichar entrada con modalidad, oscuro", showBackground = true, widthDp = 420, heightDp = 400)
@Composable
internal fun ClockWidgetBeforeActionsPreviewDark() = BrandPreviewSurface(dark = true) { PreviewClockBeforeActionsWidget() }

@Composable
internal fun PreviewClockFooter() = BrandButton("Ver mis fichajes", onClick = {}, variant = ButtonVariant.Text, tone = ButtonTone.Ink)

@Composable
internal fun ClockWidgetPreviewContent() {
    Column(verticalArrangement = Arrangement.spacedBy(BrandSpacing.s7)) {
        PreviewClockWidget(emptyList())
        PreviewClockWidget(PreviewClockOpen)
        PreviewClockWidget(PreviewClockFullDay, footer = { PreviewClockFooter() })
        PreviewClockWidget(PreviewClockOpen, error = "No se pudo registrar la salida: vuelve a intentarlo.")
        PreviewClockWidget(emptyList(), dayState = ClockWidgetDayState.Vacation)
        // La pantalla de fichaje del móvil: sin etiqueta bajo la cifra y el botón a todo el ancho.
        PreviewClockWidget(emptyList(), elapsedLabelHidden = true, blockActions = true)
        PreviewClockWidget(PreviewClockOpen, showEntries = false, elapsedLabelHidden = true, blockActions = true)
    }
}

@Preview(name = "ClockWidget — claro", showBackground = true, widthDp = 420, heightDp = 2800)
@Composable
internal fun ClockWidgetPreviewLight() = BrandPreviewSurface(dark = false) { ClockWidgetPreviewContent() }

@Preview(name = "ClockWidget — oscuro", showBackground = true, widthDp = 420, heightDp = 2800)
@Composable
internal fun ClockWidgetPreviewDark() = BrandPreviewSurface(dark = true) { ClockWidgetPreviewContent() }

@Preview(name = "ClockWidget — en curso, claro", showBackground = true, widthDp = 420, heightDp = 1400)
@Composable
internal fun ClockWidgetInProgressPreviewLight() = BrandPreviewSurface(dark = false) { ClockWidgetInProgressPreviewContent() }

@Preview(name = "ClockWidget — en curso, oscuro", showBackground = true, widthDp = 420, heightDp = 1400)
@Composable
internal fun ClockWidgetInProgressPreviewDark() = BrandPreviewSurface(dark = true) { ClockWidgetInProgressPreviewContent() }
