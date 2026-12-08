import StudiolxdBrand

/// Paridad de R7 (la app de fichaje): ClockWidget, Logo, Link y Card. Cada entrada: nombre de la ficha → prop `union` → `rawValue`
/// de los casos del enum.
let r7Parity: [String: [String: [String]]] = [
    "ClockWidget": [
        "dayState": ClockWidgetDayState.allCases.map(\.rawValue),
        "statusTone": ClockWidgetStatusTone.allCases.map(\.rawValue),
        "headingLevel": HeadingLevel.allCases.map { String($0.rawValue) },
    ],
    "Logo": [
        "size": LogoSize.allCases.map(\.rawValue),
    ],
    "Link": [
        "tone": LinkTone.allCases.map(\.rawValue),
        "iconPosition": LinkIconPosition.allCases.map(\.rawValue),
    ],
    "Card": [
        "tone": CardTone.allCases.map(\.rawValue),
    ],
]
