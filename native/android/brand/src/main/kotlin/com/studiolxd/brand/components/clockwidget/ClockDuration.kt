package com.studiolxd.brand.components.clockwidget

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
