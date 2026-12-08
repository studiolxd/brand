package com.studiolxd.brand.components.clockwidget

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.studiolxd.brand.components.button.BrandButton
import com.studiolxd.brand.components.button.ButtonVariant
import com.studiolxd.brand.components.text.BrandHeading
import com.studiolxd.brand.components.text.HeadingLevel
import com.studiolxd.brand.components.text.headingFontSize
import com.studiolxd.brand.support.BrandBasicText
import com.studiolxd.brand.support.brandBaseTextStyle
import com.studiolxd.brand.support.scaledByFontScale
import com.studiolxd.brand.support.toScaledDp
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlinx.coroutines.delay
import com.studiolxd.brand.tokens.BrandAlertTokens as A
import com.studiolxd.brand.tokens.BrandClockWidgetTokens as T
import com.studiolxd.brand.tokens.BrandTableTokens as Table
import com.studiolxd.brand.tokens.BrandTextTokens as Text

/**
 * El fichaje del día (`ClockWidget` de React): en qué estado está, cuánto se lleva trabajado y los tramos ya fichados.
 *
 * ```kotlin
 * BrandClockWidget(
 *     entries = today,
 *     date = "jueves, 19 de septiembre",
 *     onClockIn = if (canClockIn) ({ clockIn() }) else null,
 *     onClockOut = if (canClockOut) ({ clockOut() }) else null,
 *     pending = saving,
 *     footer = { BrandButton("Ver mis fichajes", onClick = { openHistory() }, variant = ButtonVariant.Text) },
 * )
 *
 * // Lo que se elige antes de fichar, encima del botón; lo secundario, en el pie.
 * BrandClockWidget(
 *     entries = today,
 *     onClockIn = { clockIn(mode) },
 *     beforeActions = { BrandSelectField("Modalidad", mode, { mode = it }, modes) },
 *     footer = { BrandButton("Ver mis fichajes", onClick = { openHistory() }, variant = ButtonVariant.Text) },
 * )
 * ```
 *
 * **No ficha, ni sabe de permisos, ni de husos.** Recibe los tramos y llama a [onClockIn]/[onClockOut]; la app decide qué
 * pasa después y le vuelve a pasar los tramos. Tampoco decide si hoy se trabaja: eso llega en [dayState].
 *
 * - El reloj corre solo mientras haya un tramo abierto —un tic por segundo, con `LaunchedEffect`— y se para al cerrarlo.
 *   [now] lo congela. La cifra cambia sin animación: con «quitar animaciones» no hay nada que quitar.
 * - La tabla de tramos y el aviso de error son parte del widget (tokens `table.*` en talla `sm` y `alert.*` en tono
 *   `error`), como el `Table` y el `Alert` de React que el widget compone.
 * - Desde la escala de fuente de accesibilidad (1,3) los tramos dejan la tabla y se apilan, un bloque por tramo
 *   ([ClockWidgetEntriesArrangement]): «08:00 – 10:30» y debajo la duración, sin partir nunca una hora.
 * - TalkBack: el título es un encabezado; la cifra se lee con su etiqueta y no se anuncia a cada tic; cada tramo es una
 *   sola lectura («De 08:00 a 10:30, 2 horas 30 minutos»), en la tabla y apilado; el error es una región viva.
 * - Sin ningún tramo hoy, la cifra no dice «0 min»: dice [ClockWidgetMessages.notStarted] («No has fichado aún»), que
 *   [notStartedLabel] anula. Con algún tramo, aunque sume 0, se ve la duración.
 *
 * - Lo que está en curso se cuenta con las tres piezas del widget: la línea del punto ([statusLabel], qué pasa ahora;
 *   una etiqueta corta, sin horas), la cifra (cuánto lleva) y la tabla (desde cuándo). Con algún tramo, la cifra y la
 *   tabla salen en cualquier [dayState]: una interrupción de la desconexión en un día no laborable se cuenta igual.
 *
 * @param showTitle pinta el título. Con `false` no se pinta ni deja su hueco —para la pantalla que ya pone su propio título
 *   encima—, pero su texto ([titleLabel] o [ClockWidgetMessages.title]) sigue siendo el nombre del widget para TalkBack.
 *   Lo demás sale igual.
 * @param elapsedLabelHidden no pinta la etiqueta de la cifra («Trabajado hoy»); TalkBack la sigue leyendo.
 * @param blockActions el botón de fichar a todo el ancho del widget.
 * @param statusLabel lo que pasa ahora, en la línea del punto («En pausa», «Interrupción de la desconexión»). Es una
 *   **etiqueta corta, sin punto, sin horas**. Sale en cualquier [dayState] y gana a [dayStateLabel].
 * @param statusTone el tono del punto. Sin él, `Active` con un tramo abierto y `Neutral` sin él.
 * @param primaryAction la acción principal, en el sitio y con el estilo del botón de fichar, en cualquier [dayState]. Con
 *   ella no se pintan «Fichar entrada» ni «Fichar salida».
 * @param beforeActions lo que hay que elegir **antes** de la acción —la modalidad al fichar la entrada, por ejemplo—. Se
 *   pinta justo encima del botón de fichar o de [primaryAction], con la separación de las demás piezas del widget
 *   (`clock-widget.gap`). Si no hay botón, no se pinta.
 * @param footer el pie del widget, debajo de todo: lo secundario, como el enlace al histórico de fichajes. Lo que haga
 *   falta para la acción va en [beforeActions].
 */
@Composable
fun BrandClockWidget(
    entries: List<ClockEntry>,
    modifier: Modifier = Modifier,
    date: String? = null,
    dayState: ClockWidgetDayState = ClockWidgetDayState.Working,
    onClockIn: (() -> Unit)? = null,
    onClockOut: (() -> Unit)? = null,
    pending: Boolean = false,
    disabled: Boolean = false,
    error: String? = null,
    now: Instant? = null,
    locale: Locale = Locale.forLanguageTag("es-ES"),
    timeZone: ZoneId? = null,
    headingLevel: HeadingLevel = HeadingLevel.H2,
    showTitle: Boolean = true,
    showEntries: Boolean = true,
    elapsedLabelHidden: Boolean = false,
    blockActions: Boolean = false,
    messages: ClockWidgetMessages = ClockWidgetMessages.Es,
    titleLabel: String? = null,
    clockInLabel: String? = null,
    clockOutLabel: String? = null,
    pendingLabel: String? = null,
    elapsedLabel: String? = null,
    notStartedLabel: String? = null,
    dayStateLabel: String? = null,
    statusLabel: String? = null,
    statusTone: ClockWidgetStatusTone? = null,
    primaryAction: ClockWidgetPrimaryAction? = null,
    formatDuration: ((hours: Int, minutes: Int) -> String)? = null,
    // Antes de `footer`, que sigue siendo el último: una lambda al final de la llamada sigue yendo al pie.
    beforeActions: (@Composable () -> Unit)? = null,
    footer: (@Composable () -> Unit)? = null,
) {
    val running = ClockDuration.isRunning(entries)
    // Un tic por segundo, y solo mientras el turno esté abierto y nadie haya congelado el reloj.
    val live = running && now == null
    var tick by remember { mutableStateOf(Instant.now()) }
    LaunchedEffect(live) {
        if (!live) return@LaunchedEffect
        while (true) {
            tick = Instant.now()
            delay(1_000)
        }
    }
    val instant = now ?: tick

    val duration = { minutes: Int ->
        val (h, m) = ClockDuration.split(minutes)
        formatDuration?.invoke(h, m) ?: messages.durationValue(h, m)
    }
    val total = ClockDuration.clockedMinutes(entries, instant)
    val layout = ClockWidgetLayout.resolve(
        entries, dayState, messages, dayStateLabel, statusLabel, statusTone,
        hasPrimaryAction = primaryAction != null, hasClockIn = onClockIn != null, hasClockOut = onClockOut != null,
        titleLabel = titleLabel, showTitle = showTitle, hasDate = date != null,
        hasBeforeActions = beforeActions != null,
    )
    val status = layout.status
    val enabled = !(pending || disabled)
    // El botón es uno: la acción principal de la app, si la hay, y si no, fichar entrada o salida según el turno.
    val action: @Composable () -> Unit = {
        when (layout.action) {
            ClockWidgetLayout.Action.Primary -> if (primaryAction != null) {
                BrandButton(
                    if (pending) pendingLabel ?: messages.pending else primaryAction.label,
                    onClick = primaryAction.onAction,
                    variant = if (primaryAction.destructive) ButtonVariant.Outline else ButtonVariant.Primary,
                    destructive = primaryAction.destructive, block = blockActions, enabled = enabled,
                )
            }
            ClockWidgetLayout.Action.ClockOut -> if (onClockOut != null) {
                BrandButton(
                    if (pending) pendingLabel ?: messages.pending else clockOutLabel ?: messages.clockOut,
                    onClick = onClockOut, variant = ButtonVariant.Outline, destructive = true, block = blockActions, enabled = enabled,
                )
            }
            ClockWidgetLayout.Action.ClockIn -> if (onClockIn != null) {
                BrandButton(
                    if (pending) pendingLabel ?: messages.pending else clockInLabel ?: messages.clockIn,
                    onClick = onClockIn, variant = ButtonVariant.Primary, block = blockActions, enabled = enabled,
                )
            }
            ClockWidgetLayout.Action.None -> Unit
        }
    }
    // Lo que se elige antes de la acción, encima del botón —si lo hay—, y el botón: dos piezas de la columna, separadas por
    // su `gap`.
    val actions: @Composable () -> Unit = {
        // Un solo bloque, como el `<div>` de React: lo que traiga dentro va seguido, sin el `gap` del widget.
        if (layout.showsBeforeActions && beforeActions != null) Column { beforeActions() }
        action()
    }
    val formatter = remember(locale, timeZone) { ClockDuration.timeFormatter(locale, timeZone) }

    // Sin el título pintado, el widget lleva su texto como nombre (el `aria-label` de la `<section>` en React), con el
    // mismo patrón que el nombre de la tabla de tramos. Pintado, TalkBack ya lo lee como encabezado y no se repite.
    val groupLabel = layout.accessibilityLabel
    val named = if (groupLabel != null) Modifier.semantics { contentDescription = groupLabel } else Modifier
    Column(modifier.fillMaxWidth().then(named), verticalArrangement = Arrangement.spacedBy(T.gap)) {
        // Sin título, ni fecha, ni línea del punto no hay cabecera: ni su hueco.
        if (layout.showsHeader) {
            Column(verticalArrangement = Arrangement.spacedBy(T.headerGap)) {
                // El título lleva su aire inferior (`text.heading-space-after`, 0,5 em) salvo si es lo último de la
                // cabecera, como el margen del `<h2>` en la web.
                if (layout.title != null) {
                    val headingGap = if (date != null || status != null) (headingFontSize(headingLevel, null) * Text.headingSpaceAfter).toScaledDp() else 0.dp
                    BrandHeading(layout.title, modifier = Modifier.padding(bottom = headingGap), level = headingLevel)
                }
                if (date != null) {
                    BrandBasicText(date, style = brandBaseTextStyle(T.dateFontSize, Text.fontWeight, Text.lineHeight, color = T.dateColor.current))
                }
                if (status != null) ClockWidgetStatus(status, layout.statusActive)
            }
        }

        if (error != null) ClockWidgetErrorNotice(error)

        // La cifra y la tabla salen en `Working` y en cualquier día con algún tramo (una interrupción de la desconexión
        // en un día no laborable se cuenta igual que una jornada).
        if (layout.showsClock) {
            // Sin ningún tramo hoy no hay cifra: «0 min» se leería como un dato. Con algún tramo, aunque sume 0, sí.
            if (entries.isEmpty()) {
                ClockWidgetNotStarted(notStartedLabel ?: messages.notStarted)
            } else {
                ClockWidgetElapsed(duration(total), elapsedLabel ?: messages.elapsed, elapsedLabelHidden)
            }

            actions()

            if (showEntries && entries.isNotEmpty()) {
                val rows = ClockWidgetEntryRows.resolve(entries, instant, messages, formatter, duration)
                when (ClockWidgetEntriesArrangement.resolve(LocalDensity.current.fontScale)) {
                    ClockWidgetEntriesArrangement.Table -> ClockWidgetEntriesTable(rows, messages)
                    ClockWidgetEntriesArrangement.Stack -> ClockWidgetEntriesStack(rows, messages)
                }
            }
        } else {
            actions()
        }

        if (footer != null) {
            Box(Modifier.padding(top = T.footerMarginBlockStart)) { footer() }
        }
    }
}

/**
 * La línea del punto: lo que pasa ahora ([statusLabel][BrandClockWidget]) o el estado del día. El punto no es la única
 * señal —el texto dice lo mismo—, así que se oculta. Se lee como el estado del widget: una región viva educada (el
 * `role="status"` de la web), que TalkBack anuncia solo cuando cambia el texto («Trabajando» → «En pausa»). No lleva
 * datos, así que no cambia con el tic.
 */
@Composable
private fun ClockWidgetStatus(text: String, open: Boolean) {
    Row(
        modifier = Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(T.statusGap),
    ) {
        Box(
            Modifier
                .size(T.statusDotSize.scaledByFontScale())
                .clearAndSetSemantics { }
                .background(if (open) T.statusDotOpenBg.current else T.statusDotClosedBg.current, RoundedCornerShape(T.statusDotRadius)),
        )
        BrandBasicText(text, style = brandBaseTextStyle(T.statusFontSize, Text.fontWeight, Text.lineHeight, color = T.statusColor.current))
    }
}

/**
 * La cifra del widget —el tiempo trabajado— y su etiqueta, leídas como una sola cosa («Trabajado hoy, 2 h 14 min»). Sin
 * región viva: TalkBack no la anuncia a cada tic (el `role="timer"` de la web). Con [labelHidden] la etiqueta no se pinta
 * pero sigue siendo la descripción del bloque (el `VisuallyHidden` de la web).
 */
@Composable
private fun ClockWidgetElapsed(value: String, label: String, labelHidden: Boolean) {
    Column(
        verticalArrangement = Arrangement.spacedBy(T.headerGap),
        modifier = Modifier.clearAndSetSemantics {
            contentDescription = label
            stateDescription = value
        },
    ) {
        BrandBasicText(
            value,
            style = brandBaseTextStyle(T.elapsedFontSize, T.elapsedFontWeight, T.elapsedLineHeight, color = T.elapsedColor.current)
                .copy(fontFeatureSettings = "tnum"),
        )
        if (!labelHidden) {
            BrandBasicText(label, style = brandBaseTextStyle(T.elapsedLabelFontSize, Text.fontWeight, Text.lineHeight, color = T.elapsedLabelColor.current))
        }
    }
}

/**
 * Lo que ocupa el sitio de la cifra antes del primer fichaje: una frase («No has fichado aún»), dos peldaños por debajo
 * de la cifra y con el peso del cuerpo (`clock-widget.not-started-*`). Se lee sola: no cuenta nada.
 */
@Composable
private fun ClockWidgetNotStarted(text: String) {
    BrandBasicText(
        text,
        style = brandBaseTextStyle(T.notStartedFontSize, T.notStartedFontWeight, T.notStartedLineHeight, color = T.notStartedColor.current),
    )
}

/** El aviso de error: el `Alert tone="error"` de React. Región viva asertiva, como el `role="alert"` de la web. */
@Composable
private fun ClockWidgetErrorNotice(message: String) {
    Box(
        Modifier
            .fillMaxWidth()
            .background(A.errorBg.current)
            .border(A.borderWidth, A.errorBorderColor.current)
            .padding(vertical = A.paddingBlock, horizontal = A.paddingInline)
            .semantics { liveRegion = LiveRegionMode.Assertive },
    ) {
        BrandBasicText(
            message,
            style = brandBaseTextStyle(A.descriptionFontSize, Text.fontWeight, A.descriptionLineHeight, color = A.errorDescriptionColor.current),
        )
    }
}

/**
 * La tabla de tramos: el `Table size="sm"` de React con entrada, salida y duración, y una fila de total si hay más de un
 * tramo. Las columnas se reparten el ancho a partes iguales. Cada fila es una sola lectura para TalkBack
 * ([ClockWidgetEntryRows]).
 */
@Composable
private fun ClockWidgetEntriesTable(rows: ClockWidgetEntryRows, messages: ClockWidgetMessages) {
    val color = Table.color.current
    Column(Modifier.fillMaxWidth().semantics { contentDescription = messages.entries }) {
        Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) { heading() }) {
            HeaderCell(messages.entryIn, color)
            HeaderCell(messages.entryOut, color)
            HeaderCell(messages.duration, color)
        }
        Line(Table.headerBorderColor.current, Table.headerBorderWidth)
        rows.rows.forEachIndexed { index, row ->
            Row(Modifier.fillMaxWidth().clearAndSetSemantics { contentDescription = row.accessibilityLabel }) {
                Cell(row.start, color)
                Cell(row.end, color)
                Cell(row.duration, color)
            }
            // La última fila del cuerpo no lleva línea inferior.
            if (index < rows.rows.lastIndex) Line(Table.rowBorderColor.current, Table.borderWidth)
        }
        rows.total?.let { total ->
            Line(Table.footerBorderColor.current, Table.footerBorderWidth)
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(Table.footerBg.current)
                    .clearAndSetSemantics { contentDescription = total.accessibilityLabel },
            ) {
                Cell(messages.total, color, Table.footerFontWeight, weight = 2f)
                Cell(total.value, color, Table.footerFontWeight)
            }
            // Las celdas del pie conservan su línea inferior: solo la última fila del cuerpo la pierde.
            Line(Table.rowBorderColor.current, Table.borderWidth)
        }
    }
}

/**
 * Los tramos apilados, desde la escala de fuente de accesibilidad: un bloque por tramo, con «entrada – salida» en una
 * línea y la duración debajo, separados con la línea de las filas de la tabla; el total, igual, con el fondo y el borde
 * del pie. Pinta con los tokens `clock-widget.stack-*`, que heredan los de la tabla `sm`. Sin cabeceras: no hay columnas
 * que nombrar, y TalkBack lee cada bloque entero.
 */
@Composable
private fun ClockWidgetEntriesStack(rows: ClockWidgetEntryRows, messages: ClockWidgetMessages) {
    Column(Modifier.fillMaxWidth().semantics { contentDescription = messages.entries }) {
        rows.rows.forEachIndexed { index, row ->
            StackBlock(
                ClockWidgetEntryRows.span(row.start, row.end), row.duration, Table.fontWeight,
                Modifier.clearAndSetSemantics { contentDescription = row.accessibilityLabel },
            )
            // Como en la tabla: el último tramo no lleva línea inferior; la cierra el borde del total (o nada).
            if (index < rows.rows.lastIndex) Line(T.stackBorderColor.current, T.stackBorderWidth)
        }
        rows.total?.let { total ->
            Line(T.stackTotalBorderColor.current, T.stackTotalBorderWidth)
            StackBlock(
                messages.total, total.value, T.stackTotalFontWeight,
                Modifier
                    .background(T.stackTotalBg.current)
                    .clearAndSetSemantics { contentDescription = total.accessibilityLabel },
            )
            Line(T.stackBorderColor.current, T.stackBorderWidth)
        }
    }
}

@Composable
private fun StackBlock(first: String, second: String, fontWeight: FontWeight, modifier: Modifier) {
    val style = brandBaseTextStyle(T.stackFontSize, fontWeight, T.stackLineHeight, color = T.stackColor.current)
    Column(modifier.fillMaxWidth().padding(vertical = T.stackPaddingBlock, horizontal = T.stackPaddingInline)) {
        BrandBasicText(first, style = style)
        BrandBasicText(second, style = style)
    }
}

@Composable
private fun RowScope.HeaderCell(text: String, color: Color) {
    BrandBasicText(
        text,
        modifier = Modifier.weight(1f).padding(vertical = Table.smHeaderPaddingBlock, horizontal = Table.smHeaderPaddingInline),
        style = brandBaseTextStyle(Table.smFontSize, Table.headerFontWeight, Table.lineHeight, color = color),
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
    )
}

@Composable
private fun RowScope.Cell(text: String, color: Color, fontWeight: FontWeight = Table.fontWeight, weight: Float = 1f) {
    BrandBasicText(
        text,
        modifier = Modifier.weight(weight).padding(vertical = Table.smCellPaddingBlock, horizontal = Table.smCellPaddingInline),
        style = brandBaseTextStyle(Table.smFontSize, fontWeight, Table.lineHeight, color = color),
    )
}

@Composable
private fun Line(color: Color, width: Dp) {
    Box(Modifier.fillMaxWidth().height(width).background(color).clearAndSetSemantics { })
}
