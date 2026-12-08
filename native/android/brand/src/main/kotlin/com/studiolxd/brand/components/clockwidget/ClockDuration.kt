package com.studiolxd.brand.components.clockwidget

import com.studiolxd.brand.components.button.ACCESSIBILITY_FONT_SCALE
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.time.chrono.IsoChronology
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeFormatterBuilder
import java.time.format.FormatStyle
import java.util.Locale
import kotlin.math.floor
import kotlin.math.max

/** `ClockWidget` `dayState`: el estado del día. `Working` es el único en el que se ficha. Mismos valores que React. */
enum class ClockWidgetDayState(val value: String) {
    Working("working"),
    NonWorking("non-working"),
    Vacation("vacation"),
    Absence("absence"),
}

/**
 * `ClockWidget` `statusTone`: el tono del punto de la línea de estado. [Active]: algo está en curso (el turno, una pausa,
 * una espera, una interrupción de la desconexión) y el punto se enciende. [Neutral]: no corre nada (un día no laborable,
 * unas vacaciones) y el punto va con la línea del sistema. Mismos valores que React.
 */
enum class ClockWidgetStatusTone(val value: String) {
    Active("active"),
    Neutral("neutral"),
}

/**
 * La acción principal que la app pone en el sitio del botón de fichar (`primaryAction` de React): la que cierra lo que
 * está en curso («Terminar la interrupción», «Reanudar la jornada»). Con ella el widget no pinta «Fichar entrada» ni
 * «Fichar salida».
 *
 * @param label el texto del botón, ya traducido.
 * @param onAction se llama al pulsar el botón.
 * @param destructive la acción hace perder algo o lo cierra: el botón va en `Outline` destructivo, como «Fichar salida».
 */
data class ClockWidgetPrimaryAction(
    val label: String,
    val onAction: () -> Unit,
    val destructive: Boolean = false,
)

/**
 * Lo que pinta el widget, decidido sin vista: el título y el nombre del widget, la línea del punto, si hay cifra y qué
 * botón ocupa el sitio del de fichar.
 * Las mismas reglas que `ClockWidget.tsx`, y lo que comprueban las pruebas de lógica.
 */
internal data class ClockWidgetLayout(
    /** El título que se pinta; `null` con `showTitle = false`. */
    val title: String?,
    /**
     * El nombre del widget para TalkBack: el título sin pintar, solo cuando no se pinta (pintado, ya se lee como
     * encabezado). El `aria-label` de la `<section>` en React.
     */
    val accessibilityLabel: String?,
    /** La cabecera (título, fecha y línea del punto) existe: sin ninguna de las tres no se pinta, ni su hueco. */
    val showsHeader: Boolean,
    /** El texto de la línea del punto; `null`, sin línea. */
    val status: String?,
    /** El punto encendido (`status-dot-open-bg`) o apagado (`status-dot-closed-bg`). */
    val statusActive: Boolean,
    /** La cifra (o «No has fichado aún») y la tabla: en `Working`, y en cualquier día con algún tramo. */
    val showsClock: Boolean,
    /** El botón que ocupa el sitio del de fichar. */
    val action: Action,
    /** Lo que se elige antes de la acción (`beforeActions`) se pinta, encima del botón: solo si llega y hay botón. */
    val showsBeforeActions: Boolean = false,
) {
    enum class Action { None, ClockIn, ClockOut, Primary }

    companion object {
        fun resolve(
            entries: List<ClockEntry>,
            dayState: ClockWidgetDayState,
            messages: ClockWidgetMessages,
            dayStateLabel: String? = null,
            statusLabel: String? = null,
            statusTone: ClockWidgetStatusTone? = null,
            hasPrimaryAction: Boolean = false,
            hasClockIn: Boolean = false,
            hasClockOut: Boolean = false,
            titleLabel: String? = null,
            showTitle: Boolean = true,
            hasDate: Boolean = false,
            hasBeforeActions: Boolean = false,
        ): ClockWidgetLayout {
            val running = ClockDuration.isRunning(entries)
            val working = dayState == ClockWidgetDayState.Working
            val title = titleLabel ?: messages.title
            val status = statusLabel?.takeIf { it.isNotEmpty() } ?: dayStateLabel ?: messages.dayState(dayState)
            val action = when {
                hasPrimaryAction -> Action.Primary
                working && running && hasClockOut -> Action.ClockOut
                working && !running && hasClockIn -> Action.ClockIn
                else -> Action.None
            }
            return ClockWidgetLayout(
                title = if (showTitle) title else null,
                accessibilityLabel = if (showTitle) null else title,
                showsHeader = showTitle || hasDate || status != null,
                status = status,
                statusActive = (statusTone ?: if (running) ClockWidgetStatusTone.Active else ClockWidgetStatusTone.Neutral) ==
                    ClockWidgetStatusTone.Active,
                showsClock = working || entries.isNotEmpty(),
                action = action,
                // Sin botón no hay nada que preparar: el hueco de encima no se pinta.
                showsBeforeActions = hasBeforeActions && action != Action.None,
            )
        }
    }
}

/** Un tramo fichado (`ClockEntry` de React): la entrada y, si ya se fichó, la salida. Sin [end], es el turno abierto. */
data class ClockEntry(val id: String, val start: Instant, val end: Instant? = null)

/** La aritmética del fichaje, la misma que `clockDuration.ts`: aparte del composable para probarla sin montar nada. */
object ClockDuration {
    /**
     * Los minutos de un tramo. Uno abierto se mide contra [now]; uno que acaba antes de empezar —un reloj que se movió
     * hacia atrás— cuenta cero. Redondea como `Math.round` (las medias, hacia arriba).
     */
    fun entryMinutes(entry: ClockEntry, now: Instant): Int {
        val millis = Duration.between(entry.start, entry.end ?: now).toMillis()
        return max(0, floor(millis / 60_000.0 + 0.5).toInt())
    }

    /** Los minutos del día: la suma de todos los tramos, con el abierto medido contra [now]. */
    fun clockedMinutes(entries: List<ClockEntry>, now: Instant): Int = entries.sumOf { entryMinutes(it, now) }

    /** Si hay algún tramo sin salida: el turno está abierto. */
    fun isRunning(entries: List<ClockEntry>): Boolean = entries.any { it.end == null }

    /** Las horas y los minutos de una cantidad de minutos. */
    fun split(minutes: Int): Pair<Int, Int> = minutes / 60 to minutes % 60

    /**
     * El formateador de la hora de cada tramo: el `hour: '2-digit', minute: '2-digit'` de `Intl` (la hora con dos cifras
     * también en los idiomas de 12 horas), en el idioma y el huso dados.
     */
    fun timeFormatter(locale: Locale, zone: ZoneId?): DateTimeFormatter {
        val pattern = DateTimeFormatterBuilder.getLocalizedDateTimePattern(null, FormatStyle.SHORT, IsoChronology.INSTANCE, locale)
        return DateTimeFormatter.ofPattern(twoDigitHour(pattern), locale).withZone(zone ?: ZoneId.systemDefault())
    }

    /** `H:mm` → `HH:mm`, `h:mm a` → `hh:mm a`: la hora sin cero delante del patrón local pasa a dos cifras. */
    internal fun twoDigitHour(pattern: String): String {
        val out = StringBuilder()
        var i = 0
        var quoted = false
        while (i < pattern.length) {
            val c = pattern[i]
            if (c == '\'') quoted = !quoted
            if (!quoted && c in "HhkK") {
                var run = 0
                while (i < pattern.length && pattern[i] == c) { run++; i++ }
                repeat(max(2, run)) { out.append(c) }
                continue
            }
            out.append(c)
            i++
        }
        return out.toString()
    }
}

/**
 * Los textos del fichaje (el espacio `clockWidget` del catálogo de React). La duración es una función: «2 h 14 min» se
 * escribe distinto en cada idioma. Por defecto, [ClockWidgetMessages.Es].
 */
data class ClockWidgetMessages(
    val title: String,
    val clockIn: String,
    val clockOut: String,
    val pending: String,
    val elapsed: String,
    /** Lo que ocupa el sitio de la cifra cuando hoy no hay ningún tramo. Con valor por defecto: un catálogo escrito
     *  antes de que existiera la clave (con argumentos con nombre) sigue compilando y la dice en castellano. */
    val notStarted: String = NOT_STARTED_ES,
    val entries: String,
    val entryIn: String,
    val entryOut: String,
    val duration: String,
    val running: String,
    val total: String,
    val nonWorking: String,
    val vacation: String,
    val absence: String,
    val durationValue: (hours: Int, minutes: Int) -> String,
    /** Cómo se **dice** una duración, para TalkBack: «2 horas 30 minutos», sin las abreviaturas de [durationValue]. */
    val durationSpoken: (hours: Int, minutes: Int) -> String = DURATION_SPOKEN_ES,
    /** La lectura de un tramo cerrado, como un solo elemento: «De 08:00 a 10:30, 2 horas 30 minutos». */
    val entryLabel: (start: String, end: String, duration: String) -> String = ENTRY_LABEL_ES,
    /** La lectura del tramo abierto: «Desde las 10:45, en curso, 1 hora 12 minutos». */
    val entryRunningLabel: (start: String, duration: String) -> String = ENTRY_RUNNING_LABEL_ES,
) {
    /** El rótulo de un día en el que no se ficha; `null` en `Working`. */
    fun dayState(state: ClockWidgetDayState): String? = when (state) {
        ClockWidgetDayState.Working -> null
        ClockWidgetDayState.NonWorking -> nonWorking
        ClockWidgetDayState.Vacation -> vacation
        ClockWidgetDayState.Absence -> absence
    }

    companion object {
        /** El castellano de [notStarted], su valor por defecto. */
        const val NOT_STARTED_ES = "No has fichado aún"

        /** El castellano de [durationSpoken], su valor por defecto (como [notStarted]): «2 horas 30 minutos». */
        val DURATION_SPOKEN_ES: (Int, Int) -> String = { h, m ->
            val hours = "$h ${if (h == 1) "hora" else "horas"}"
            val minutes = "$m ${if (m == 1) "minuto" else "minutos"}"
            if (h == 0) minutes else if (m == 0) hours else "$hours $minutes"
        }

        /** El castellano de [entryLabel]: «De 08:00 a 10:30, 2 horas 30 minutos». */
        val ENTRY_LABEL_ES: (String, String, String) -> String = { start, end, duration -> "De $start a $end, $duration" }

        /** El castellano de [entryRunningLabel]: «Desde las 10:45, en curso, 1 hora 12 minutos»; «desde la 01:00». */
        val ENTRY_RUNNING_LABEL_ES: (String, String) -> String = { start, duration ->
            "Desde ${if (Regex("^0?1\\D").containsMatchIn(start)) "la" else "las"} $start, en curso, $duration"
        }

        /** El castellano de respaldo, el mismo que `messages/es/clockWidget.ts`. */
        val Es = ClockWidgetMessages(
            title = "Fichaje", clockIn = "Fichar entrada", clockOut = "Fichar salida", pending = "Fichando…",
            elapsed = "Trabajado hoy", notStarted = NOT_STARTED_ES, entries = "Fichajes de hoy", entryIn = "Entrada", entryOut = "Salida",
            duration = "Duración", running = "en curso", total = "Total", nonWorking = "Día no laborable",
            vacation = "Día de vacaciones", absence = "Día de ausencia",
            durationValue = { h, m -> if (h == 0) "$m min" else if (m == 0) "$h h" else "$h h $m min" },
        )
    }
}

/**
 * Cómo se pintan los tramos. Desde la escala de fuente de accesibilidad ([ACCESSIBILITY_FONT_SCALE], 1,3: la que hace de
 * las tallas AX de iOS, que Android no tiene como categoría) las tres columnas no caben en un móvil —las cabeceras se
 * cortan y una hora se parte en dos líneas— y los tramos se **apilan**, un bloque por tramo. Por debajo, la tabla de
 * siempre. Lo decide la escala y no el ancho, como el `isAccessibilitySize` de SwiftUI: fuera de esas escalas la
 * disposición no cambia nunca, y no salta mientras el reloj corre.
 */
internal enum class ClockWidgetEntriesArrangement {
    Table, Stack;

    companion object {
        fun resolve(fontScale: Float): ClockWidgetEntriesArrangement =
            if (fontScale >= ACCESSIBILITY_FONT_SCALE) Stack else Table
    }
}

/**
 * Los tramos ya escritos —entrada, salida, duración— y la lectura de TalkBack de cada uno, la misma en las dos
 * disposiciones: cada tramo es un único elemento («De 08:00 a 10:30, 2 horas 30 minutos»; abierto, «Desde las 10:45, en
 * curso, 1 hora 12 minutos»). Aparte del composable para probarlo sin montar nada.
 */
internal data class ClockWidgetEntryRows(val rows: List<Row>, val total: Total?) {
    data class Row(val id: String, val start: String, val end: String, val duration: String, val accessibilityLabel: String)

    /** El total escrito y su lectura; no hay con un solo tramo. */
    data class Total(val value: String, val accessibilityLabel: String)

    companion object {
        fun resolve(
            entries: List<ClockEntry>,
            now: Instant,
            messages: ClockWidgetMessages,
            formatter: DateTimeFormatter,
            duration: (Int) -> String,
        ): ClockWidgetEntryRows {
            val spoken = { minutes: Int -> ClockDuration.split(minutes).let { (h, m) -> messages.durationSpoken(h, m) } }
            val rows = entries.map { entry ->
                val start = formatter.format(entry.start)
                val minutes = ClockDuration.entryMinutes(entry, now)
                val end = entry.end?.let { formatter.format(it) }
                Row(
                    entry.id, start, end ?: messages.running, duration(minutes),
                    if (end != null) messages.entryLabel(start, end, spoken(minutes))
                    else messages.entryRunningLabel(start, spoken(minutes)),
                )
            }
            val total = ClockDuration.clockedMinutes(entries, now)
            return ClockWidgetEntryRows(
                rows,
                if (entries.size > 1) Total(duration(total), "${messages.total}, ${spoken(total)}") else null,
            )
        }

        /**
         * «08:00 – 10:30» sin cortes dentro de una hora: los espacios de cada hora («en curso», «08:00 AM») son duros y
         * el guion va pegado a la entrada con otro, así que si la línea no cabe baja la salida entera.
         */
        fun span(start: String, end: String): String = "${nonBreaking(start)}\u00A0– ${nonBreaking(end)}"

        private fun nonBreaking(text: String) = text.replace(' ', '\u00A0')
    }
}
