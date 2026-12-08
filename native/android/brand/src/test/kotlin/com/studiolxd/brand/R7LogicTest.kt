package com.studiolxd.brand

import com.studiolxd.brand.components.card.CardArrowWidth
import com.studiolxd.brand.components.card.CardTone
import com.studiolxd.brand.components.card.cardAccessibilityText
import com.studiolxd.brand.components.clockwidget.ClockDuration
import com.studiolxd.brand.components.clockwidget.ClockEntry
import com.studiolxd.brand.components.clockwidget.ClockWidgetDayState
import com.studiolxd.brand.components.clockwidget.ClockWidgetLayout
import com.studiolxd.brand.components.clockwidget.ClockWidgetMessages
import com.studiolxd.brand.components.clockwidget.ClockWidgetStatusTone
import androidx.compose.ui.unit.dp
import com.studiolxd.brand.components.link.LinkIconPosition
import com.studiolxd.brand.components.link.LinkTone
import com.studiolxd.brand.components.link.linkColors
import com.studiolxd.brand.components.logo.BrandLogoData
import com.studiolxd.brand.tokens.BrandLinkTokens
import com.studiolxd.brand.components.logo.LogoSize
import java.time.Instant
import java.time.ZoneOffset
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** La lógica de R7: la aritmética y los textos del fichaje (los casos de `ClockWidget.test.tsx`) y el logotipo, y el enlace. */
class R7LogicTest {
    private fun at(h: Int, m: Int, s: Int = 0): Instant = Instant.parse("2026-03-15T00:00:00Z").plusSeconds(h * 3600L + m * 60L + s)
    private val now = at(10, 0)

    @Test
    fun entriesCountTheirMinutes() {
        assertEquals(88, ClockDuration.entryMinutes(ClockEntry("1", at(8, 2), at(9, 30)), now))
        assertEquals(15, ClockDuration.entryMinutes(ClockEntry("1", at(9, 45)), now))
        assertEquals(0, ClockDuration.entryMinutes(ClockEntry("1", at(10, 0), at(9, 0)), now))
    }

    @Test
    fun minutesRoundLikeMathRound() {
        assertEquals(0, ClockDuration.entryMinutes(ClockEntry("1", at(9, 0), at(9, 0, 29)), now))
        assertEquals(1, ClockDuration.entryMinutes(ClockEntry("1", at(9, 0), at(9, 0, 30)), now))
    }

    @Test
    fun theDayAddsEveryEntry() {
        val entries = listOf(ClockEntry("1", at(8, 2), at(9, 30)), ClockEntry("2", at(9, 45)))
        assertEquals(103, ClockDuration.clockedMinutes(entries, now))
        assertTrue(ClockDuration.isRunning(entries))
        assertFalse(ClockDuration.isRunning(entries.take(1)))
        assertFalse(ClockDuration.isRunning(emptyList()))
        assertEquals(1 to 43, ClockDuration.split(103))
    }

    @Test
    fun textsComeFromTheCatalogue() {
        val es = ClockWidgetMessages.Es
        assertEquals("15 min", es.durationValue(0, 15))
        assertEquals("2 h", es.durationValue(2, 0))
        assertEquals("1 h 43 min", es.durationValue(1, 43))
        assertNull(es.dayState(ClockWidgetDayState.Working))
        assertEquals("Día no laborable", es.dayState(ClockWidgetDayState.NonWorking))
        assertEquals("Día de vacaciones", es.dayState(ClockWidgetDayState.Vacation))
        assertEquals("Día de ausencia", es.dayState(ClockWidgetDayState.Absence))
    }

    /** «No has fichado aún» es una clave nueva con su castellano por defecto: un catálogo anterior sigue compilando. */
    @Test
    fun notStartedHasItsSpanishDefault() {
        assertEquals("No has fichado aún", ClockWidgetMessages.Es.notStarted)
        val older = ClockWidgetMessages.Es.copy(title = "Time clock")
        assertEquals("No has fichado aún", older.notStarted)
        val written = ClockWidgetMessages(
            title = "Time clock", clockIn = "Clock in", clockOut = "Clock out", pending = "Clocking…", elapsed = "Worked today",
            entries = "Today's entries", entryIn = "In", entryOut = "Out", duration = "Duration", running = "running",
            total = "Total", nonWorking = "Non-working day", vacation = "Day off", absence = "Absence",
            durationValue = { h, m -> "${h}h ${m}min" },
        )
        assertEquals(ClockWidgetMessages.NOT_STARTED_ES, written.notStarted)
    }

    @Test
    fun timesHaveTwoDigitsLikeIntl() {
        val es = ClockDuration.timeFormatter(Locale.forLanguageTag("es-ES"), ZoneOffset.UTC)
        assertEquals("08:02", es.format(at(8, 2)))
        assertEquals("hh:mm a", ClockDuration.twoDigitHour("h:mm a"))
        assertEquals("HH:mm", ClockDuration.twoDigitHour("HH:mm"))
        assertEquals("HH 'h' mm", ClockDuration.twoDigitHour("H 'h' mm"))
    }

    // Lo que está en curso (los casos de `ClockWidget.test.tsx`).
    private val openDay = listOf(ClockEntry("1", at(8, 0), at(9, 30)), ClockEntry("2", at(9, 45)))
    private val paused = listOf(ClockEntry("1", at(7, 30), at(10, 0)))
    private val es = ClockWidgetMessages.Es

    @Test
    fun statusToneMatchesReact() {
        assertEquals(listOf("active", "neutral"), ClockWidgetStatusTone.entries.map { it.value })
    }

    @Test
    fun statusLabelShowsTheLineInWorking() {
        val layout = ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, statusLabel = "Trabajando", hasClockOut = true)
        assertEquals("Trabajando", layout.status)
        assertTrue(layout.statusActive, "con un tramo abierto el punto se enciende solo")
        val without = ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, hasClockOut = true)
        assertNull(without.status)
        assertEquals(ClockWidgetLayout.Action.ClockOut, without.action)
    }

    @Test
    fun statusLabelWinsAndStatusToneDecidesTheDot() {
        val pausedLayout = ClockWidgetLayout.resolve(
            paused, ClockWidgetDayState.Working, es, dayStateLabel = "Otro", statusLabel = "En pausa", statusTone = ClockWidgetStatusTone.Active,
        )
        assertEquals("En pausa", pausedLayout.status)
        assertTrue(pausedLayout.statusActive)
        val waiting = ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, statusLabel = "En espera", statusTone = ClockWidgetStatusTone.Neutral)
        assertFalse(waiting.statusActive)
    }

    @Test
    fun primaryActionReplacesTheClockButtons() {
        for (entries in listOf(paused, openDay)) {
            val layout = ClockWidgetLayout.resolve(entries, ClockWidgetDayState.Working, es, hasPrimaryAction = true, hasClockIn = true, hasClockOut = true)
            assertEquals(ClockWidgetLayout.Action.Primary, layout.action)
        }
        val nonWorking = ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.NonWorking, es, hasPrimaryAction = true)
        assertEquals(ClockWidgetLayout.Action.Primary, nonWorking.action, "la acción principal sale también en un día sin tramos")
    }

    @Test
    fun anInterruptionOnANonWorkingDayShowsTheClock() {
        val interruption = listOf(ClockEntry("i", at(9, 26)))
        val layout = ClockWidgetLayout.resolve(
            interruption, ClockWidgetDayState.NonWorking, es, statusLabel = "Interrupción de la desconexión", hasPrimaryAction = true, hasClockIn = true,
        )
        assertEquals("Interrupción de la desconexión", layout.status)
        assertTrue(layout.statusActive)
        assertTrue(layout.showsClock)
        assertEquals(ClockWidgetLayout.Action.Primary, layout.action)
        assertEquals(34, ClockDuration.clockedMinutes(interruption, now))
    }

    @Test
    fun aNonWorkingDayWithoutEntriesStaysAsBefore() {
        val layout = ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.NonWorking, es, hasClockIn = true)
        assertEquals("Día no laborable", layout.status)
        assertFalse(layout.statusActive)
        assertFalse(layout.showsClock)
        assertEquals(ClockWidgetLayout.Action.None, layout.action, "en un día en el que no se ficha no hay botón de fichar")
    }

    // Sin título (los casos de `showTitle` de `ClockWidget.test.tsx`).
    @Test
    fun theTitleIsPaintedByDefaultAndIsNotRepeatedAsALabel() {
        val layout = ClockWidgetLayout.resolve(paused, ClockWidgetDayState.Working, es)
        assertEquals("Fichaje", layout.title)
        assertNull(layout.accessibilityLabel, "pintado, TalkBack ya lo lee como encabezado")
        assertTrue(layout.showsHeader)
    }

    @Test
    fun withoutTitleItIsStillTheName() {
        val layout = ClockWidgetLayout.resolve(paused, ClockWidgetDayState.Working, es, showTitle = false)
        assertNull(layout.title)
        assertEquals("Fichaje", layout.accessibilityLabel)
        val custom = ClockWidgetLayout.resolve(paused, ClockWidgetDayState.Working, es, titleLabel = "Mi jornada", showTitle = false)
        assertEquals("Mi jornada", custom.accessibilityLabel)
    }

    /** La story `Sin título`: una interrupción terminada, en `Working` y sin acciones. Sin título, fecha ni línea no hay cabecera. */
    @Test
    fun withoutTitleNorDateNorStatusThereIsNoHeader() {
        val finished = listOf(ClockEntry("i", at(9, 26), at(9, 58)))
        val layout = ClockWidgetLayout.resolve(finished, ClockWidgetDayState.Working, es, showTitle = false)
        assertFalse(layout.showsHeader)
        assertTrue(layout.showsClock)
        assertEquals(ClockWidgetLayout.Action.None, layout.action)
        assertEquals(32, ClockDuration.clockedMinutes(finished, now))
        assertTrue(ClockWidgetLayout.resolve(finished, ClockWidgetDayState.Working, es, showTitle = false, hasDate = true).showsHeader)
        val waiting = ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, statusLabel = "En espera", hasClockOut = true, showTitle = false)
        assertTrue(waiting.showsHeader)
        assertEquals("En espera", waiting.status)
        assertEquals(ClockWidgetLayout.Action.ClockOut, waiting.action)
    }

    // Antes de la acción (los casos de `beforeActions` de `ClockWidget.test.tsx`).
    @Test
    fun beforeActionsIsPaintedOnlyWithAnAction() {
        assertTrue(ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.Working, es, hasClockIn = true, hasBeforeActions = true).showsBeforeActions)
        assertTrue(ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, hasClockOut = true, hasBeforeActions = true).showsBeforeActions)
        assertTrue(
            ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.NonWorking, es, hasPrimaryAction = true, hasBeforeActions = true).showsBeforeActions,
        )
        assertFalse(
            ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.Working, es, hasClockIn = true).showsBeforeActions,
            "sin `beforeActions` no queda hueco",
        )
    }

    @Test
    fun withoutAnActionBeforeActionsIsNotPainted() {
        // Sin manejador, en un día en el que no se ficha y con el turno abierto sin `onClockOut`: no hay botón.
        assertFalse(ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.Working, es, hasBeforeActions = true).showsBeforeActions)
        assertFalse(
            ClockWidgetLayout.resolve(emptyList(), ClockWidgetDayState.Vacation, es, hasClockIn = true, hasBeforeActions = true).showsBeforeActions,
        )
        assertFalse(ClockWidgetLayout.resolve(openDay, ClockWidgetDayState.Working, es, hasClockIn = true, hasBeforeActions = true).showsBeforeActions)
    }

    @Test
    fun logoKeepsTheReactDrawing() {
        assertEquals(listOf("sm", "md", "lg", "xl", "2xl", "3xl"), LogoSize.entries.map { it.value })
        assertEquals(9, BrandLogoData.paths.size)
        assertEquals(925.5f, BrandLogoData.WIDTH)
        assertEquals(265.5f, BrandLogoData.HEIGHT)
    }

    @Test
    fun linkEnumsMatchReact() {
        assertEquals(listOf("accent", "ink", "accent-1"), LinkTone.entries.map { it.value })
        assertEquals(listOf("start", "end"), LinkIconPosition.entries.map { it.value })
    }

    /** Línea en reposo y ninguna bajo el puntero o el dedo, en los tres tonos; accent-1 es la lavanda solo en oscuro. */
    @Test
    fun linkStatesFollowTheTokens() {
        LinkTone.entries.forEach { tone ->
            assertTrue(linkColors(tone, active = false, dark = false).second > 0.dp)
            assertEquals(0.dp, linkColors(tone, active = true, dark = false).second)
        }
        assertEquals(BrandLinkTokens.color.light, linkColors(LinkTone.Accent1, active = false, dark = false).first)
        assertEquals(BrandLinkTokens.accent1Color.dark, linkColors(LinkTone.Accent1, active = false, dark = true).first)
        assertEquals(BrandLinkTokens.inkColor.dark, linkColors(LinkTone.Ink, active = true, dark = true).first)
    }

    @Test
    fun cardTonesAreReacts() {
        assertEquals(listOf("primary", "outline", "accent-1", "accent-2", "support-1", "support-2"), CardTone.entries.map { it.value })
    }

    /** Lo que lee TalkBack: el texto entero de la tarjeta, como el nombre accesible del `<a>`; `ctaLabel` va al final. */
    @Test
    fun cardReadsItsWholeText() {
        assertEquals("Fichar, Ir al fichaje", cardAccessibilityText("Fichar", null, "Ir al fichaje"))
        assertEquals("LMS, Plataformas., Ver más", cardAccessibilityText("LMS", "Plataformas.", "Ver más"))
        assertEquals("Catálogo", cardAccessibilityText("Catálogo", null, null))
    }

    /** La flecha copia el mínimo de `arrow.width-lg` (72 px), el que la web usa en un móvil. */
    @Test
    fun cardArrowCopiesTheWebMinimum() {
        assertEquals(72.dp, CardArrowWidth)
    }
}
