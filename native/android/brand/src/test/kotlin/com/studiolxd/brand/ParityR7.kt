package com.studiolxd.brand

import com.studiolxd.brand.components.clockwidget.ClockWidgetDayState
import com.studiolxd.brand.components.logo.LogoSize
import com.studiolxd.brand.components.text.HeadingLevel

/** Paridad de R7 (la app de fichaje): ClockWidget y Logo. */
internal val parityR7: Map<String, Map<String, List<String>>> = mapOf(
    "ClockWidget" to mapOf(
        "dayState" to ClockWidgetDayState.entries.map { it.value },
        "headingLevel" to HeadingLevel.entries.map { it.value },
    ),
    "Logo" to mapOf(
        "size" to LogoSize.entries.map { it.value },
    ),
)
