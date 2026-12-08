package com.studiolxd.brand

import com.studiolxd.brand.components.card.CardTone
import com.studiolxd.brand.components.clockwidget.ClockWidgetDayState
import com.studiolxd.brand.components.clockwidget.ClockWidgetStatusTone
import com.studiolxd.brand.components.link.LinkIconPosition
import com.studiolxd.brand.components.link.LinkTone
import com.studiolxd.brand.components.logo.LogoSize
import com.studiolxd.brand.components.text.HeadingLevel

/** Paridad de R7 (la app de fichaje): ClockWidget, Logo, Link y Card. */
internal val parityR7: Map<String, Map<String, List<String>>> = mapOf(
    "ClockWidget" to mapOf(
        "dayState" to ClockWidgetDayState.entries.map { it.value },
        "statusTone" to ClockWidgetStatusTone.entries.map { it.value },
        "headingLevel" to HeadingLevel.entries.map { it.value },
    ),
    "Logo" to mapOf(
        "size" to LogoSize.entries.map { it.value },
    ),
    "Link" to mapOf(
        "tone" to LinkTone.entries.map { it.value },
        "iconPosition" to LinkIconPosition.entries.map { it.value },
    ),
    "Card" to mapOf(
        "tone" to CardTone.entries.map { it.value },
    ),
)
