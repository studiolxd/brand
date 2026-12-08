package com.studiolxd.brand

import com.studiolxd.brand.components.clockwidget.ClockDuration
import com.studiolxd.brand.components.clockwidget.ClockEntry
import com.studiolxd.brand.components.clockwidget.ClockWidgetEntriesArrangement
import com.studiolxd.brand.components.clockwidget.ClockWidgetEntryRows
import com.studiolxd.brand.components.clockwidget.ClockWidgetMessages
import java.time.Instant
import java.time.ZoneOffset
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/**
 * `ClockWidget` con texto grande: cuándo se apilan los tramos y cómo se lee cada uno. Los mismos casos que
 * `ClockWidget.test.tsx` y `ClockWidgetLogicTests.swift`.
 */
class ClockWidgetLargeTextLogicTest {
    private fun at(h: Int, m: Int): Instant = Instant.parse("2026-03-15T00:00:00Z").plusSeconds(h * 3600L + m * 60L)

    private fun rows(entries: List<ClockEntry>, now: Instant, messages: ClockWidgetMessages = ClockWidgetMessages.Es) =
        ClockWidgetEntryRows.resolve(
            entries, now, messages, ClockDuration.timeFormatter(Locale.forLanguageTag("es-ES"), ZoneOffset.UTC),
        ) { minutes -> ClockDuration.split(minutes).let { (h, m) -> messages.durationValue(h, m) } }

    @Test
    fun theEntriesStackFromTheAccessibilityFontScale() {
        assertEquals(ClockWidgetEntriesArrangement.Table, ClockWidgetEntriesArrangement.resolve(1f))
        assertEquals(ClockWidgetEntriesArrangement.Table, ClockWidgetEntriesArrangement.resolve(1.15f))
        assertEquals(ClockWidgetEntriesArrangement.Table, ClockWidgetEntriesArrangement.resolve(1.29f))
        assertEquals(ClockWidgetEntriesArrangement.Stack, ClockWidgetEntriesArrangement.resolve(1.3f))
        assertEquals(ClockWidgetEntriesArrangement.Stack, ClockWidgetEntriesArrangement.resolve(2f))
    }

    @Test
    fun eachEntryIsReadAsOneElement() {
        val r = rows(listOf(ClockEntry("1", at(8, 0), at(9, 30)), ClockEntry("2", at(9, 45))), at(10, 0))
        assertEquals(
            listOf("De 08:00 a 09:30, 1 hora 30 minutos", "Desde las 09:45, en curso, 15 minutos"),
            r.rows.map { it.accessibilityLabel },
        )
        assertEquals(listOf("09:30", "en curso"), r.rows.map { it.end })
        assertEquals(listOf("1 h 30 min", "15 min"), r.rows.map { it.duration })
        assertEquals("1 h 45 min", r.total?.value)
        assertEquals("Total, 1 hora 45 minutos", r.total?.accessibilityLabel)
    }

    @Test
    fun aSingleEntryHasNoTotal() {
        assertNull(rows(listOf(ClockEntry("1", at(8, 0), at(9, 30))), at(10, 0)).total)
    }

    @Test
    fun theArticleAgreesWithOneOClock() {
        assertEquals(
            "Desde la 01:00, en curso, 30 minutos",
            rows(listOf(ClockEntry("n", at(1, 0))), at(1, 30)).rows.single().accessibilityLabel,
        )
    }

    @Test
    fun spokenDurationsComeFromTheCatalogue() {
        val say = ClockWidgetMessages.Es.durationSpoken
        assertEquals("1 minuto", say(0, 1))
        assertEquals("45 minutos", say(0, 45))
        assertEquals("1 hora", say(1, 0))
        assertEquals("2 horas 30 minutos", say(2, 30))
        assertEquals("1 hora 12 minutos", say(1, 12))
    }

    /** Un catálogo escrito antes de las claves de lectura las dice en castellano; uno que las trae, manda. */
    @Test
    fun readingKeysHaveTheirSpanishDefault() {
        val old = ClockWidgetMessages(
            title = "Time clock", clockIn = "Clock in", clockOut = "Clock out", pending = "Clocking…", elapsed = "Worked today",
            entries = "Today's entries", entryIn = "In", entryOut = "Out", duration = "Duration", running = "running",
            total = "Total", nonWorking = "Non-working day", vacation = "Day off", absence = "Absence",
            durationValue = { h, m -> "${h}h ${m}min" },
        )
        assertEquals("De 08:00 a 09:30, 1 hora", old.entryLabel("08:00", "09:30", "1 hora"))
        val en = old.copy(
            durationSpoken = { h, m -> "$h hours $m minutes" },
            entryLabel = { s, e, d -> "From $s to $e, $d" },
            entryRunningLabel = { s, d -> "Since $s, running, $d" },
        )
        assertEquals(
            listOf("From 08:00 to 09:30, 1 hours 30 minutes", "Since 09:45, running, 0 hours 15 minutes"),
            rows(listOf(ClockEntry("1", at(8, 0), at(9, 30)), ClockEntry("2", at(9, 45))), at(10, 0), en)
                .rows.map { it.accessibilityLabel },
        )
    }

    /** Una hora, o «en curso», no se parte por dentro: espacios duros dentro y el guion pegado a la entrada. */
    @Test
    fun theSpanNeverBreaksInsideATime() {
        assertEquals("08:00 – 10:30", ClockWidgetEntryRows.span("08:00", "10:30"))
        assertEquals("10:45 – en curso", ClockWidgetEntryRows.span("10:45", "en curso"))
        assertEquals("08:00 AM – 10:30 AM", ClockWidgetEntryRows.span("08:00 AM", "10:30 AM"))
        assertEquals(1, ClockWidgetEntryRows.span("08:00", "10:30").count { it == ' ' })
    }
}
