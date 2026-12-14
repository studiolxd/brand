# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
pnpm storybook        # Launch Storybook on port 6006

# Build
pnpm build:tokens     # Regenerar tokens CSS+SCSS+JSON desde Style Dictionary (sd.config.mjs)
pnpm build:email-assets # Regenerar public/email/ (logotipo PNG + fuente): lo que se publica en el host de assets del correo
pnpm build:native-fonts # Regenerar los TTF de las librerías nativas (Swift y Android) desde los woff2 de src/assets/fonts/
pnpm native:parity    # Valida las fichas de paridad de native/parity/ contra el tipo de props de React
pnpm build:lib        # Build de librería React → dist/ (¡solo componentes JS/CSS!)
pnpm build:css        # Bundle CSS standalone → dist/brand.css
pnpm build:tokens-css # Bundle de tokens CSS → dist/tokens.css
pnpm build:fonts-css  # Bundle de @font-face → dist/fonts.css (@studiolxd/brand/fonts)
pnpm build:all        # Los cinco builds anteriores, en el orden obligatorio (ya no hay prepare: dist/ va committeado)
pnpm build-storybook  # Build estático de Storybook

# Quality
pnpm lint             # Run ESLint (flat config format)
pnpm test             # Vitest: proyectos unit (node) + components (jsdom + Testing Library)
pnpm test:stories     # Vitest: stories en navegador (Playwright/Chromium), en claro (`storybook`) y en oscuro (`storybook-dark`) — pesado
pnpm release:check    # Puerta de calidad: lint + tsc + test + paridad + build:all + sync de dist/ y de native/ + npm pack sin nativo (--with-stories añade test:stories; --with-native añade swift build/test y ./gradlew build)

# Despliegue del Storybook (https://brand.studiolxd.com) — tras aprobar el stage de npm
pnpm deploy:storybook             # construye en el VPS, sube a ghcr.io y recrea el contenedor
pnpm deploy:storybook --dry-run   # solo imprime las guardas y los comandos

# Docker — Storybook image → ghcr.io (a mano)
docker buildx build --platform linux/amd64 -t ghcr.io/studiolxd/studiolxd-brand:latest --push .
```

> **IMPORTANTE:** Cada vez que se modifique un archivo JSON de tokens, ejecutar `pnpm build:tokens` antes de commitear. Los CSS bajo `src/tokens/` son auto-generados y se sobreescriben en el siguiente build.
>
> **IMPORTANTE:** `pnpm build:lib` borra y regenera `dist/` pero **no** regenera `dist/brand.css`, `dist/tokens.css` ni `dist/fonts.css`. Después de `build:lib` ejecutar siempre `pnpm build:css && pnpm build:tokens-css && pnpm build:fonts-css`, o usar `pnpm build:all` para el build completo.
>
> **IMPORTANTE:** No se taggea (`git tag vX.Y.Z`) sin `pnpm release:check` en verde. El script (`scripts/release-check.mjs`) encadena `lint` → `tsc -b` → `test` → `build:all` y termina comprobando que `dist/` quedó realmente regenerado y en sync: (1) que existe un artefacto en `dist/` para cada entrada de `package.json#exports`, y (2) que `git status --porcelain -- dist` queda limpio tras el build — si el build cambia algo en `dist/`, es que el `dist/` committeado no correspondía al `src/` actual, exactamente el fallo que dejó pasar v27.1.0 sin `dist`. `test:stories` es un paso opcional (`pnpm release:check -- --with-stories`) porque depende de Chromium/Playwright y no siempre está disponible (p. ej. en redes restringidas). NO se engancha a ningún hook de ciclo de vida (`prepack`/`prepare`/`postinstall`): `postinstall` se ejecuta al instalar el paquete en cada consumidor —y `prepare`, en la época en que se instalaba por git— y rompería la instalación de la suite (pasó en v25.28.0). El guardián es correr `release:check` a mano antes del `git tag`. Ver también § «Flujo al publicar cambios».
>
> **IMPORTANTE — caja de ficheros en `dist/` (macOS):** macOS trae `git` con `core.ignorecase=true` por defecto. Bajo eso, un rename a otra caja (`Logo.js` → `logo.js`) dentro de `dist/` puede dejar el DISCO al día pero el ÍNDICE de git con el nombre viejo, y `git status --porcelain` no lo marca como sucio porque en un filesystem insensible a mayúsculas ambos nombres «son» el mismo fichero — así se publicó v37.5.2 con `dist/` en mayúscula y los imports en minúscula, rompiendo la resolución en Turbopack (sensible a mayúsculas incluso en macOS). `release-check.mjs` ya lo detecta (compara `git ls-files -z dist` contra el disco con `readdirSync`, sensible a mayúsculas, en `scripts/lib/case-guard.mjs`), pero además conviene `git config core.ignorecase false` en este repo (no se versiona — es de `.git/config`, cada clon/worktree lo necesita por su cuenta) para que `git status` deje de ocultar estos renames. Si el guardián falla: `git rm -r --cached dist && git -c core.ignorecase=false add -A dist`.

Testing: cuatro proyectos Vitest — `unit` (node, `src/**/*.test.ts` + `scripts/**/*.test.ts`), `components` (jsdom + Testing Library, `src/**/*.test.tsx`, setup en `test/setup.ts`) y dos de stories en Chromium vía Playwright: `storybook` (en claro) y `storybook-dark` (el mismo catálogo con el global `backgrounds` en `dark`, D43). `pnpm test` corre los dos primeros; `pnpm test:stories` los dos de stories (y con él `release:check -- --with-stories`). Para iterar solo una superficie: `pnpm vitest run --project storybook-dark`.

Fundamentos y componentes no se pisan: **Foundations explica el sistema** (reglas, escalas, catálogos, el porqué) y **la doc de un componente explica su API** (props, uso, contrato). Cada hecho vive en un solo sitio; el otro remite. Los tokens globales (`icon.size-*`, `breakpoint.*`…) se tabulan en Foundations; en la doc del componente solo van los tokens propios de ese componente.

Tests de story: toda story de prueba se llama `Test — …` y lleva `tags: ['!dev']`. Sigue ejecutándose en `test:stories` (cada story es un test; `play` añade las afirmaciones), pero no aparece en el catálogo ni en las docs: el Storybook solo enseña usos reales.

**Un `play` no puede dar por hecho lo que en local le regala el runner.** `pnpm test:stories` renderiza dentro de `act()`, que vacía los efectos de React antes de llamar al `play`; un navegador de verdad —el Storybook compilado, el de captura de Chromatic— no lo hace. De ahí tres reglas, salidas de las 19 stories que rompían en Chromatic y pasaban en local (v34.0.2):

- **Lo que monta un efecto se espera, no se busca.** Un portal (`Modal`, `Sheet`, `Popover`) o un escucha de `window` (el arrastre de `AvatarUpload`) puede no existir todavía cuando arranca el `play`: `await screen.findByRole('dialog')` en vez de `document.querySelector('.modal__content')`, y el evento sintético dentro del `waitFor` que comprueba su efecto, para que se reintente.
- **Se espera al valor final, nunca a `animationend`/`transitionend`.** Donde las animaciones están desactivadas —el navegador de captura— ese evento no llega nunca y el `play` se cuelga hasta el timeout, que Chromatic cuenta como *component error*. `await waitFor(() => expect(getComputedStyle(el).opacity).toBe('1'))`.
- **Un color no se parsea a mano y una fuente no se da por cargada.** El CSS del Storybook compilado va minificado, así que un token puede llegar como `#fff` y no como `#ffffff`: el valor se resuelve con el navegador (una sonda con `color: var(--token)` y su `getComputedStyle`). Y `document.fonts.ready` resuelve en vacío si el `play` corre antes de la primera maqueta: las caras que se vayan a comprobar o a medir se piden con `document.fonts.load(...)`.

**El addon a11y está en `error`** (D16, `.storybook/preview.tsx`): una violación de axe hace fallar `test:stories`. Una regla solo se desactiva **por story** (`parameters: { a11y: { config: { rules: [{ id, enabled: false }] } } }`), nunca global ni la a11y entera, y con un comentario encima que diga si es **decisión pendiente** del operador (contraste: regla 9) o **falso positivo**, y por qué.

**La auditoría corre en las dos superficies** (D43). El proyecto `storybook-dark` (`vite.config.ts`) pasa el catálogo entero con `initialGlobals: { backgrounds: { value: 'dark' } }` —el mismo global que el switcher de fondos y el modo `oscuro` de Chromatic—, así que `withSurface` pone `data-theme="dark"` en el `<html>` y axe audita cada story en oscuro, portales incluidos. Queda fuera lo que no tiene superficie oscura: lo `SOLO_CLARO` (el correo, la tarjeta social, y el test que comprueba un valor en claro y tiene su pareja `SOLO_OSCURO`). Como el filtro del runner solo mira etiquetas y las de CSF tienen que ser literales, `chromatic: SOLO_CLARO` va **siempre** con la etiqueta `tags: ['solo-claro']`; lo vigila `src/stories/utils/chromaticModes.test.ts`. Lo `SOLO_OSCURO` corre en los dos proyectos (mismo render; no se excluye del claro). Una regla desactivada por story vale para las dos superficies, así que el comentario dice en cuál falla. El falso positivo recurrente en oscuro es `link-in-text-block` del enlace en texto corrido (axe no ve la línea de `box-shadow`): se desactiva con `parameters: { a11y: SIN_LINK_IN_TEXT_BLOCK }` (`src/stories/utils/a11y.ts`).

**Única exclusión global — un nodo de terceros, no una regla** (D42): `parameters.a11y.context = { exclude: ['[data-base-ui-focus-guard]'] }` en `.storybook/preview.tsx`. Son los centinelas de foco que Base UI pone alrededor de todo popup abierto (Popover, Menu, Select, los calendarios…): `span` con `aria-hidden` y `tabindex="0"` que, al tabular, devuelven el foco al popup o al disparador. Que el lector no los vea es lo correcto, pero axe los da por `aria-hidden-focus`, y según el momento de la pasada saltaba en unas stories u otras: la regla llegó a estar desactivada en 16. Excluir el nodo deja `aria-hidden-focus` vigilando todo lo que escribe brand; desactivar la regla, no. No se añade otra exclusión global: lo demás sigue yendo por story. El `exclude` se suma al del addon (su propio chrome); una story que declare su propio `context.exclude` lo sustituye (los parámetros fusionan objetos pero reemplazan listas) y tiene que repetir el selector.

Chromatic (regresión visual): el token del proyecto NO va en el `package.json` ni en el repo. Vive **fuera del repo**, en `~/.config/slxd/chromatic.env` como `CHROMATIC_PROJECT_TOKEN`; se carga con `set -a; . ~/.config/slxd/chromatic.env; set +a` antes de llamar al CLI, que lo lee solo.

Se corre **en cada release, después de `pnpm release:check` y antes del `git tag`**: `pnpm chromatic`, que ya lleva `--exit-zero-on-changes` (un cambio visual no rompe el flujo; un error de componente sí devuelve código distinto de cero). Para iterar sobre un subconjunto sin subir el catálogo entero, `pnpm chromatic --only-story-names "Molecules/Modal/**"`; para validar sin consumir snapshots, `npx chromatic --dry-run`.

Cada story se captura en **dos modos**, `claro` y `oscuro` (§ «Stories de dark mode y superficie oscura»), así que el coste por story es de dos snapshots. Lo que acota la factura no es recortar modos sino `onlyChanged` (TurboSnap, ya activo en `chromatic.config.json`): solo se vuelve a fotografiar lo que toca el commit.

La **revisión y la aceptación** de los cambios visuales se hacen en chromatic.com, nunca desde el CLI: no se usa `--auto-accept-changes`.

## Architecture

Librería de componentes React publicada en el registro de npm (`@studiolxd/brand`). Dos salidas de build:

- **`dist/`** — componentes React (ESM) + estilos, para cualquier aplicación React. **No hay barril** (no existen `dist/index.js` ni `dist/index.css`, ni export `"."`): cada entrada de `scripts/entry-points.mjs` sale como `dist/<nombre>.js` con su propio `dist/<nombre>.css`, que `scripts/post-build.mjs` le enlaza con un `import './<nombre>.css'` en la primera línea (detrás del `'use client'` si lo lleva), y se importa por su subruta (`@studiolxd/brand/button`). Lo que comparten varias entradas sale a `dist/_shared/` y los tipos a `dist/_types/`. Junto a eso, tres hojas sueltas: `dist/brand.css` (`build:css`, todo el CSS), `dist/tokens.css` (`build:tokens-css`, solo los tokens) y `dist/fonts.css` (`build:fonts-css`, los `@font-face`).
- **`src/tokens/scss/`** — tokens SCSS sin `var()`, con valores resueltos, distribuidos directamente desde el repo (no pasan por `dist/`). Para cualquier aplicación que no use React y necesite los tokens (PHP, servidor, herramientas de diseño…). Dos entrypoints auto-generados por `build:tokens`: `_index.scss` (`@forward`, Sass moderno — export `./scss`) y `_index.legacy.scss` (`@import`, para compiladores sin `@use`/`@forward` como el scssphp de Moodle — export `./scss/legacy`). También hay exports por fichero: `./scss/global/*`, `./scss/components/*`, `./scss/molecules/*`.

**Atomic Design** en `src/stories/`:
- `atoms/` — elementos básicos (Button, Input, Link…)
- `molecules/` — combinaciones de átomos (InputField, Form…)
- `organisms/` — secciones complejas (DataTable, Chart, ConversationThread…)
- `sections/` — bloques de página completos (AppHeader, SiteHeader, SiteShell…)
- `templates/` — layouts reutilizables con contenido variable (ChatShell, ErrorPage, PublicPageShell…)
- `pages/` — instancias de página completas (Auth, Onboarding, Status…)
- `foundations/` — documentación de tokens (colores, tipografía, espaciado…)
- `email/` — el correo: layout y primitivas sobre `react-email`. Categoría aparte porque el medio no es la web (ver § «El correo»)

Cada componente tiene tres archivos co-localizados:
- `ComponentName.tsx` — componente funcional tipado
- `ComponentName.stories.tsx` — stories con `Meta<typeof Component>` / `StoryObj`; `title` sigue el patrón `'Átomos/Nombre'`, `'Moléculas/Nombre'`, etc.
- `ComponentName.css` — estilos BEM importados por el TSX

**Storybook MCP**: configurado en `localhost:6006`. Usar siempre las herramientas MCP para verificar props antes de usarlas — nunca asumir propiedades.

### Checklist para añadir un nuevo componente

Cada componente nuevo debe registrarse en **dos sitios** o no estará disponible para los consumidores del paquete:

1. **`scripts/entry-points.mjs`** — añadir entrada en `entryPoints` con la ruta al `.tsx`. Si el componente tiene estado interno, eventos o usa hooks del browser, añadirlo también a `clientComponents` (genera el `'use client'` en el `.js` compilado). Si además recibe funciones (`renderLink`) y tiene que poder usarse desde un Server Component, no se marca entero: lo que lee el contexto se aparta a una isla cliente con su propia entrada interna (sin subruta en `exports`), como `LegalFooterNav`. El post-build hace que un módulo de servidor importe un componente cliente siempre por su entrada `'use client'` y no por su cuerpo en `_shared/` (`scripts/lib/client-boundary.mjs`), y `scripts/client-boundary.test.ts` falla si una entrada de servidor alcanza contexto o hooks sin cruzar esa frontera.
2. **`package.json` › `exports`** — añadir entrada `"./nombre"` con `types` apuntando a `dist/_types/.../Component.d.ts` e `import` apuntando a `dist/nombre.js`.

> **IMPORTANTE:** Olvidar `entry-points.mjs` o `package.json › exports` deja el componente con tipos pero sin `.js` compilado — el consumidor puede importar el tipo pero falla en runtime.
>
> **No hay barril, y no se crea.** `src/index.ts` se retiró el 2026-10-06: no se publicaba (no hay export `"."`), se mantenía a mano y se desincronizaba. Cada componente se importa por su subruta. Un barril además arrastraría los peers opcionales: cualquier app que importase un `Button` tendría que instalar `react-email`, `react-hook-form`, `@tanstack/react-table` y `react-image-crop` para resolver el import.

## CSS y tokens

### Reglas no negociables

1. **Token first, siempre.** Toda propiedad CSS debe referenciar un token (`var(--...)`). Sin valores hardcoded (colores, tamaños, espaciado, tipografía, radios…).
2. **Tokens en cascada.** Los tokens de componente heredan de tokens de control/base cuando aplica (ej. `--input-font-family: var(--control-font-family)`). Esto permite personalización solo con tokens, sin tocar CSS.
3. **Los archivos de token tienen fuente JSON obligatoria.** Todo CSS bajo `src/tokens/` se genera con Style Dictionary. Flujo para un nuevo conjunto de tokens: (1) crear `tokens/component/<name>.json`, (2) añadir entradas CSS y SCSS en `sd.config.mjs`, (3) ejecutar `pnpm build:tokens`. La única excepción manual es `src/tokens/index.css` (manifiesto de imports).
4. **Especificidad BEM.** Los modificadores usan doble clase (`.block.block--modifier`) para ganar sobre el selector base.
5. **Ejes inline/block, nunca x/y.** Los tokens y propiedades CSS de padding y similares usan siempre `inline`/`block` (alineado con propiedades lógicas CSS). En CSS escribir siempre `padding-block` + `padding-inline` desdoblados, nunca la shorthand `padding: a b`. **Única excepción: `src/stories/email/`** — Outlook de escritorio renderiza con el motor de Word, que no conoce `margin-block` ni `padding-inline`; ahí los *tokens* siguen la convención lógica, pero la propiedad CSS de destino va en físicas.
6. **Documentación MDX en castellano.** Cualquier archivo `.mdx` nuevo o modificado debe estar íntegramente en castellano.
7. **El subrayado es `text-decoration` con grosor y distancia de token** (D64): `text-decoration-line`, `text-decoration-thickness: <token de grosor>`, `text-underline-position: under`, `text-underline-offset: calc(<separación> - <grosor>)` y `text-decoration-skip-ink: auto`, y se reserva su hueco con `padding-block-end: <separación>`, de modo que la línea cae en el borde inferior de ese hueco y nada se desplaza; **nunca `box-shadow` ni `background-image`**. Motivos: se mantiene en alto contraste (`forced-colors`), se imprime, lo reconocen las herramientas de accesibilidad (axe no pide desactivar `link-in-text-block`) y respeta las hojas de usuario; grosor y distancia siguen siendo controlables por token (`border-width.default`, 1px, y `link.underline-offset`). **En texto con interlineado de 1,3 o menos la línea se refiere a la línea base, no a los descendentes** (v56.11.0): `text-underline-position: auto` y `text-underline-offset: calc(<desde la base> - <grosor>)` con `link.title-underline-position`/`link.title-underline-baseline-offset` (`round(down, (1lh - 1cap) / 4, 1px) + 1px`: un cuarto del aire real entre renglones), porque bajo los descendentes ya está el renglón siguiente y un título de dos líneas se leía subrayando la de abajo. Lo llevan `h1`–`h6`, `Paragraph lg` y los títulos de `Alert`/`NotificationList`/`Timeline` con los alias `--link-context-*` (en `Link.css`; un contenedor nuevo con interlineado ≤ 1,3 que deje pasar enlaces se añade ahí), y `ProjectCard`/`SiteSearch`/`SiteNav`/`Stepper` con su par `*-hover-line-position`/`*-hover-line-baseline-offset`. Lo de interlineado 1 que pueda partir (`Button text`, `Breadcrumb`) sube a interlineado de lectura con margen negativo (`*-multiline-line-height`). Criterio: en título, aire con su renglón ≤ ½ del aire con las mayúsculas del siguiente; en lectura, más cerca de su tinta (descendentes incluidos) que del siguiente. Los iconos de un enlace no se subrayan. Si hay línea o no lo dice un token de `text-decoration-line` (`link.decoration-line`, `link.hover-decoration-line`, el `surface-dark-*` de `site-nav`…), nunca un grosor 0: el navegador pinta como mínimo un píxel de dispositivo. Un componente que viste sus propios enlaces anula la línea en su clase con `text-decoration-line: none; padding-block-end: 0`; basta en reposo, porque el hover de la base no escribe `text-decoration-*` (pasa el estado por los alias `--link-state-*`). Una línea de estado que marca una **caja** y no un texto (la de hover de una celda de `Calendar`, del botón de `NumberInput`, de la entrada de `TableOfContents`) no es un subrayado y sigue siendo una sombra interior con su token de color. **Una excepción, y no se amplía:** `src/vendor/normalize.css`, que es de terceros y no se toca. El correo (`src/stories/email/`) ya subraya con `text-decoration: underline` y se desubraya en hover —la misma técnica—; solo se queda sin los tokens de grosor y distancia, que el motor de Word de Outlook no entiende. La regla completa, con el porqué, en Foundations → Bordes § «El subrayado es `text-decoration`, con grosor y distancia de token»; la vigila `src/stylesheets/underline.test.ts`.
8. **Tokens de feedback (error/success/warning/destructive): el sufijo dice la propiedad CSS de destino.** `*-text-on-light|dark` SOLO `color`/borde/outline sobre la superficie ambiente, jamás `background`; `*-fill` SOLO fondos sólidos (universal: mismo color en superficie clara y oscura); `*-fill-text` para el contenido sobre un fill. NO existe par "tint" (contenedor suave): se retiró el 2026-08-24 por inventado — no reintroducir. **Excepción declarada: `warning-*` (el tramo intermedio) tiene DOS tokens, no cuatro** — `warning-fill` (`{color.yellow}`, el amarillo de marca) y `warning-fill-text` (`{color.primary}`, el prusia, 11,17:1). No existen `warning-text-on-light` ni `warning-text-on-dark` y no se añaden: un aviso va SIEMPRE como relleno con tinta prusia, nunca como tinta suelta — el amarillo da 1,50:1 sobre blanco (no llega al 3:1 de WCAG 1.4.11) y sobre prusia se confundiría con la marca. El intento de darle un ámbar propio (`color.amber`/`color.amber-light`) entró en v30.10.0 y se revirtió: la paleta no se amplía para tapar un rol. El porqué completo, en Foundations › Colores § «El aviso tiene dos tokens, no cuatro».
9. **No se inventan colores.** Un token de color nuevo —de rol, de componente, de estado— solo puede referenciar **primitivos que ya existan** en `tokens/color/` (`palette.json`, `brand.json`, y los de sistema/neutros ya definidos). Añadir un hex nuevo a la paleta es una **decisión explícita del operador**, nunca un efecto lateral de un encargo: si al resolver una tarea parece que falta un color, **se dice y no se crea**. El caso de hoy es el ejemplo de lo que NO se hace: para dar cuerpo al rol `warning` se inventaron `color.amber` (#7D4C00) y `color.amber-light` (#F59E0B) —dos colores de sistema que nadie había aprobado— en el mismo commit que el rol. Se revirtieron enteros el 2026-09-05: el aviso se pinta con `{color.yellow}`, que la paleta ya tenía. Ampliar la paleta para tapar un rol es siempre peor que dejar el rol con la forma que le corresponde (ver la regla 8). Excepción declarada: `tokens/color/chart.json`, la paleta de visualización de datos, derivada de los tonos de marca en OKLCH con el método escrito en cada `$description`; aprobada el 2026-10-07. No se amplía sin decisión del operador.
10. **El pie de un diálogo: `Cancelar` solo si el diálogo ejecuta algo.** (a) Si el modal tiene un botón principal que **ejecuta** —formulario, acción, confirmación— lleva `Cancelar`: `Button variant="outline"`, **siempre el primero en el DOM** del `footer` del `Modal`, y el principal después. De ese orden sale la colocación sola: en escritorio `Cancelar` a la izquierda y el principal a la derecha; por debajo de `md` el pie invierte la columna (`column-reverse`, ya en `dialogSurface.css`) y el principal queda arriba. (b) Si el modal **solo se mira** (informativo) o **elegir un ítem ya lo cierra** (selector), NO lleva `Cancelar`: no hay nada que cancelar, y se cierra con el aspa y con `Escape` — como mucho, un `Cerrar`. (c) Los botones **nunca** van en las acciones del `Form` dentro de un `Modal`: van en el `footer` del `Modal` y el submit se ata al formulario con el atributo nativo `form={id}`. (d) `ConfirmDialog` ya lo cumple por construcción; un diálogo de confirmación se escribe con él, no a mano. La regla completa, con los tres ejemplos, en la doc de `Modal` § «El pie: cuándo hay Cancelar».

11. **Ningún componente emite un atributo `style`.** Las apps sirven `style-src 'self'` sin `'unsafe-inline'`, y el navegador descarta en silencio cualquier atributo `style` del HTML (sin violación en consola). Un valor calculado va por `data-*` + una regla por valor en la hoja (`SiteNav` `data-columns`, `ProgressBar` `data-value`), por atributos de presentación de SVG (`Chart`, `Sparkline`, `Skeleton`: `fill`, `stroke`, `width`, `height`…), o —solo para lo que se pinta en cliente, nunca para el primer render del servidor— por el CSSOM con `useCssProperties` (`src/stories/constants/css-properties.ts`). **El arrastre no es excepción**: lo que calcula un motor de arrastre (dnd-kit) aterriza en `Sortable` (v49.4.0), que lo escribe por el CSSOM en `--sortable-*` y publica el estado en `data-dragging`; el `transform` lo pone la hoja. Regla ESLint activa sobre `src/stories/**/*.tsx`; excepciones declaradas: `email/` y `og/` (medios sin CSS), y el catálogo (`*.stories.tsx`, `*.test.tsx`, `foundations/`), que no viaja en el paquete. Entró en v33.0.0 (2026-09-10). **La excepción que no controlamos: Base UI.** Sus inputs nativos en la sombra (los que sincronizan el valor con un `<form>` en Select, Combobox, Checkbox, Radio, Switch, NumberField…) y sus centinelas de foco (`data-base-ui-focus-guard`) se ocultan con un atributo `style` que sí sale en el HTML del servidor. Por eso la CSP compartida de slxd (`packages/kit/src/security/csp.ts`) añade `style-src-attr 'unsafe-inline'` desde el 2026-09-12: sin él, esos inputs se verían. Cualquier app nueva que sirva una CSP necesita lo mismo. La regla de arriba sigue intacta para lo que escribe brand.

12. **El HTML que no viene de React entra por `Prose html`** (v49.4.0), ya saneado por el consumidor: el DS no lleva sanitizador ni va a llevarlo. Un `dangerouslySetInnerHTML` suelto en un `<div>` desnudo deja ese texto fuera de la escala, del ritmo y de la medida de lectura — que es lo que `Prose` existe para dar. `html` es excluyente con `children` por tipo.

13. **Nombres de token: `<componente>-<talla>-<parte>-<estado>-<propiedad>`** (D9, v51): `button-outline-hover-bg`, `menu-item-hover-color`, `modal-max-width`, `input-lg-height`. (a) El **estado va antes de la propiedad** (`link-hover-color`, nunca `link-color-hover`; con dos estados, el del control primero: `checkbox-checked-disabled-bg`). (b) **`bg`**, nunca `background` — también el rol global del lienzo, `color.bg.light|dark`. (c) **`max-width`/`min-width`**, nunca `width-max`/`width-min`. (d) Las medidas se llaman **`width`/`height`**, nunca `inline-size`/`block-size` en el nombre del token —la regla 5 de ejes lógicos sigue para padding, margin y gap, y el CSS puede seguir escribiendo `inline-size: var(--sheet-width)`: cambia el nombre, no la propiedad—. (e) La tinta es **`color`**, nunca `ink-color`; ojo, `link.ink-color` es el **tono** `ink` (`tone="ink"`) con su `color`, y cumple. (f) La talla va justo detrás del componente (`input.lg-height`, `calendar.lg-year-grid-min-width`), porque de ese par sale la superficie pública; `container.max-width-xl`, con la talla al final, es la excepción heredada de la escala global. (g) El vocabulario de las props llega a los tokens: el tono rojo es **`error`**, nunca `danger` (`tag-error-bg`; `destructive` es una acción y se queda), y las tallas se escriben **`2xl`**, nunca `xxl` (`logo-height-2xl`). (h) Los grupos `color-picker`/`color-swatch` se quedan; a cambio, el espacio global `color.*` no usará nunca `picker` ni `swatch` como tramo. Lo vigila `scripts/token-naming.test.ts`, con sus excepciones explícitas y comentadas (hoy solo el tono `ink`). **Renombrar un token conserva el nombre viejo durante un major**, como las props: el token nuevo declara sus nombres viejos en `$extensions["com.studiolxd"].deprecatedAliases` (rutas con puntos) y el build los emite solo, en `src/tokens/deprecated-aliases.css` (`--viejo: var(--nuevo)` bajo `:root` y cada selector de superficie), al final de cada `.scss` (`scss/variables-with-deprecated-aliases`), en `tokens.json` y, para los colores globales (`color.*`), en nativo (`@available(*, deprecated, renamed:)` en Swift, `@Deprecated(ReplaceWith)` en Kotlin; los tokens de componente nativos se renombran sin alias). El alias permite LEER el nombre viejo; sobrescribirlo no llega al componente. Sin ningún alias no se genera el fichero: con el primero hay que añadir a mano `@import "./deprecated-aliases.css";` al final de `src/tokens/index.css`, y quitarlo con el último (el build y `token-naming.test.ts` fallan si no casan). Hoy no hay ninguno: los 57 de la v51 se retiraron en la v53, y el test falla si uno de esos nombres vuelve. La tabla de renombrados vive en `scripts/lib/token-renames.mjs` y en Foundations → Nombres de tokens.

### Selectores de elemento vs. clase

Los átomos que representan elementos HTML semánticos usan **selectores de elemento** directamente, sin clase BEM:

- `Link.css` → estila `a { }`, `a:hover { }`, `a:focus-visible { }` — el componente `Link` no añade className
- Otros átomos que sigan este patrón deben documentarse aquí

Los átomos que no tienen un elemento HTML unívoco (Button con variantes, Input con estados de error…) siguen usando clases BEM.

### Theming de superficie (dark)

El theming oscuro se genera desde el propio sistema de tokens. Un token de componente `surface-dark-<nombre>` (ej. `button.primary.surface-dark-bg`) es el par oscuro de `<nombre>` (`button.primary.bg`) dentro del mismo grupo JSON. El formato custom `css/variables-with-dark-mode` (`sd.formats.mjs`, registrado en `sd.config.mjs`) separa esos tokens al generar el CSS: los tokens normales van a `:root` de siempre, y cada `surface-dark-<nombre>` remapea la MISMA custom property (`--button-primary-bg`, no `--button-primary-surface-dark-bg`) bajo un selector combinado:

```css
.surface-dark,
.surface-invert,
[data-theme="dark"],
html.dark {
  --button-primary-bg: var(--color-bg-dark);
}
```

- **`.surface-invert` — la superficie CONTRARIA a la ambiente** (v38.1.0). Para el interior de un relleno que invierte el lienzo: el `Alert` `default` es prusia sobre página clara y blanco con tinta prusia sobre página oscura, y lo que se componga dentro (enlaces, botones, el aspa) tiene que leer sobre ese relleno. Está en `DARK_SELECTORS`, así que sobre página clara ya trae los valores oscuros; `src/tokens/surface-invert.css` —generado, no editar— los devuelve a claro cuando la clase cae dentro de una superficie oscura, ganando por especificidad. Dos reglas: (1) **no pinta el lienzo**, solo lleva la tinta —el relleno ya lo pinta el componente que la abre—; (2) **no va en el elemento que consume los tokens volteados**: un selector de tema sobre esa misma raíz le daría el valor de la otra cara, así que el `Alert` la pone en `.alert__content` y en el aspa y copia antes su tinta en un alias (`--alert-title-ink`). El porqué, en Foundations → Colores § «La superficie contraria a la ambiente».
- **`.surface-light` — la superficie SIEMPRE clara** (v49.8.0). El contrapunto de `.surface-dark`, para el interior de un relleno **claro y universal**: el amarillo del aviso (`Alert warning`, `Banner warning`), que es el mismo color en las dos superficies. Ni `.surface-dark` (justo al revés) ni `.surface-invert` (que sobre página clara da la cara oscura) sirven ahí. No está en `DARK_SELECTORS`: sobre página clara no hace nada, porque los tokens ya están en claro; el bloque que los devuelve a claro cuando la clase cae dentro de una superficie oscura es el mismo de `.surface-invert`: el generador emite una sola regla con los selectores de las dos clases en `src/tokens/surface-invert.css` —generado, no editar—. No hay `surface-light.css`: se quedó vacío al fundirse los bloques y se retiró en el major siguiente. Mismas dos reglas que `.surface-invert`: no pinta el lienzo, y no va en el elemento que consume los tokens volteados (el `Banner` la pone en `.banner__content`, `.banner__actions` y el aspa, y copia antes su tinta en `--banner-ink`). El porqué, en Foundations → Colores § «La superficie siempre clara».
- **Activación contextual** (`.surface-dark` en cualquier contenedor anidado) y **activación root-level** (`[data-theme="dark"]` o `html.dark`, para theme managers como `next-themes`) usan el mismo mecanismo — las custom properties se heredan por cascada, así que basta con que el selector matchee un ancestro. **No usar la clase `.dark` a secas fuera de este selector combinado.**
- **Añadir soporte oscuro a un token existente**: añadir el token hermano `surface-dark-<nombre>` en el JSON de `tokens/component/` o `tokens/molecule/` correspondiente (mismo grupo, mismo nombre con el prefijo) y ejecutar `pnpm build:tokens` — sin CSS a mano.
- `src/stylesheets/surface.css` **no existe** (retirado en v21.0.0): todo el modo oscuro sale de tokens `surface-dark-*`; no hay overrides a mano. `.surface-dark` es un lienzo (fondo y color emparejados, en `base.css`).
- El prefijo del token es `surface-dark-`, no `dark-` a secas — evita colisión con convenciones de nombre ad-hoc que pudiera tener algún componente para su propia variante BEM manual. Antes de añadir un token `surface-dark-*` nuevo, comprobar que no colisiona con un `dark-`/`-dark-` ya existente en ese JSON con otro propósito (histórico: `header.json` tuvo este caso — `dark-bg`/`nav-dark-color` eran una variante BEM manual `.header--dark`, ya migrada al sistema estándar, ver más abajo).
- En Storybook, el decorator global de fondo oscuro ya añade `.surface-dark` automáticamente.
- Cobertura: todo lo que alguna vez tuvo remapeo oscuro (definido antes a mano en `surface.css`) está migrado a este sistema, más Table, Sidebar/SidebarNav, Switcher, Modal (ya no tiene prop `dark` — reacciona solo a `html.dark`/`[data-theme="dark"]`), Header (ya no tiene prop `dark` ni clase `.header--dark` — idem), y Alert/Tag (solo las variantes cuyo color de marca colisiona con el fondo de `.surface-dark`: `default` en Alert, `primary`/`info` en Tag — el resto de variantes semánticas de Alert/Tag usan colores saturados que ya contrastan en cualquier fondo y no necesitan override).
- Patrón para variantes "prussian" (`color.primary`): varios componentes tienen una variante cuyo color de marca es `color.primary`, que resuelve al mismo valor que `color.bg.dark` (ambos son `color.prussian`) — esa variante se vuelve invisible sin un override `surface-dark-*`. Al añadir cobertura a un componente nuevo, comprobar primero si tiene esta colisión antes de asumir que "no necesita cambios en dark".
- `Button` variante `primary` es una excepción deliberada: NO tiene tokens `surface-dark-*` (se quitaron a propósito) — su fondo es `color.accent-1` (lavender) con texto `color.primary`, un par de color autocontenido que no depende de la superficie ambiente, así que se ve y contrasta igual en `.surface-dark`/`html.dark` que en claro. No añadir un override `surface-dark-*` a `button.primary` sin que sea una decisión de diseño explícita — la instrucción vigente es que se mantenga idéntico en ambos temas.
- **La regla de derivación** (Foundations → Colores § «Tema claro y oscuro»): el valor oscuro no se decide, se deriva del rol al que apunta el claro. Texto → el mismo rol `-on-dark`; superficie → el mismo rol `-on-dark`; borde, separador, anillo de foco y las líneas/barras de estado → `color.text.on-dark`; marca (relleno prusia) → el par de `Button primary` (relleno `color.accent-1` con tinta `color.primary`), y si el componente ya usa lavanda para otra variante (`Tag`, `NumberBadge`, `ProgressBar`) se invierte a blanco/prusia; feedback → `*-text-on-dark`, y los `*-fill` no cambian (son universales); deshabilitado → opacidad, sin par.
- **Un relleno autocontenido no lleva par oscuro**: `Button primary`, `Card primary`, los rellenos saturados (`accent-*`, `support-*`) de Card/Tag/Alert y los `*-fill` de feedback se ven igual en las dos superficies. Añadirles un `surface-dark-*` es el error contrario. `Alert`/`Toast` variante `default` son la excepción declarada: relleno prusia en ambas, separado por su borde blanco.
- **`color-scheme` es la única declaración oscura escrita a mano**, en `src/stylesheets/base.css`: `color-scheme: light` en `html` y `color-scheme: dark` bajo los tres selectores de `DARK_SELECTORS`. No va por token porque no toma un valor de diseño sino una palabra clave del motor, como el `border-box` y el `scroll-behavior: smooth` que ya conviven en ese fichero; un token solo añadiría una indirección sin ahorrar la escritura de los selectores. Y no se anuncia `light dark`: eso promete al navegador un modo oscuro por `prefers-color-scheme` que el DS no hace, y el chrome nativo que no podemos repintar (scrollbars, pickers nativos, autofill) salía oscuro sobre un CSS claro — el bug de las barras negras en los campos autorrellenados, arreglado en v34.0.1. Lo vigila `src/stylesheets/color-scheme.test.ts` contra `DARK_SELECTORS`, que `sd.formats.mjs` exporta para eso.
- **`src/tokens/surface-dark-derived.css` es generado** (`pnpm build:tokens`, cola de `sd.config.mjs`). Un `var()` dentro de una custom property se sustituye en el elemento que la declara: `--sheet-title-color: var(--modal-title-color)` vive en `:root` y llega al Sheet ya resuelto en claro, así que remapear `--modal-title-color` bajo `.surface-dark` no lo arrastraba. El fichero vuelve a declarar bajo los selectores oscuros todo token que referencie a otro con par oscuro, por punto fijo — mismo mecanismo que `surface-public.css`. No editarlo a mano: apuntar al token en el JSON basta.
- `sd.formats.mjs` reescribe las referencias a un `surface-dark-*` de **otro** componente al nombre claro de esa variable (`{menu.surface-dark-separator-color}` → `var(--menu-separator-color)`): el par oscuro se publica con el nombre del claro, así que la referencia literal apuntaba a una variable inexistente.
- Cobertura tras la fase 0 (2026-08-28): quedaban sin ningún valor oscuro FileUpload, NumberInput, NumberBadge, Tooltip, TypingIndicator, TimeSelect, Radio, EmptyState (icono), InputPhone (separador de país), Sidebar (asa), CommandPalette (placeholder), MultiSelect (pills) y ProgressBar (relleno primary); todos tienen ya sus pares por la regla, con story «En superficie oscura». Popover, Sheet, Menu, UserMenu, OrgSwitcher y Checkbox/Switcher/Avatar/Spinner/PasswordField no necesitaban tokens propios: heredan por el fichero derivado. Si un componente nuevo se ve mal en oscuro, la respuesta es su par `surface-dark-*` por la regla de derivación — nunca CSS a mano.

### Dos superficies de lectura (aplicación / pública)

El sistema lee a dos tamaños emparejados con las tallas de control: **aplicación** (cuerpo 16px, controles `md`) y **pública** (dentro de `SiteShell`: cuerpo 20px, controles `lg`, escala de títulos un peldaño arriba). La regla completa está en `src/stories/foundations/Typography.mdx` § «Dos superficies de lectura».

- Los seis niveles y las props `size` de `Heading`/`Fieldset` beben de una sola escala de títulos, `text.size.1`…`text.size.10` (`--text-size-N`). No usar `--font-size-N` crudo para el tamaño de un título: rompe el peldaño de la superficie pública.
- `text.paragraph.small|large.font-size` son **peldaños relativos al cuerpo**, no cifras: uno por debajo y uno por encima.
- Un componente que muestra **texto corriente** referencia `{text.font-size}` (y `{text.line-height}` si lo tiene) o, para letra menor, `{text.paragraph.small.font-size}`. Un componente de **interfaz** (todo lo que tiene tallas `sm`/`md`/`lg`) mantiene su token propio. Un campo dentro de una tabla sigue siendo un campo.
- **Los controles parten de `lg` en la superficie pública.** No se enumeran: un control declara su talla `lg` en tokens hermanos (`input.lg-height` junto a `input.height`), que es de donde bebe su modificador `--lg`, y el generador apunta en `.site-shell` cada token de partida a su hermano `lg-*`. De ahí salen además las semillas del punto fijo, así que lo que herede de un control (el `filter-bar.control-height` contra el que se centra un interruptor) sube con él. Un `size="sm"` dentro del shell sigue mandando: su modificador declara la variable en el propio elemento. Lo que sale por un portal (la lista de un `Select`, el calendario de un `DatePicker`) no hereda la superficie — mismo caso y misma respuesta que `Modal`/`Sheet`: su `container`.
- **`src/tokens/surface-public.css` es generado** (`pnpm build:tokens`, cola de `sd.config.mjs`). Vuelve a declarar bajo `.site-shell` todo token que referencie esos tokens base, porque un `var()` dentro de una custom property se sustituye en el elemento que la declara: `--alert-title-font-size: var(--text-font-size)` vive en `:root` y llega ya resuelto a 16px. No editarlo a mano; añadir la referencia en el JSON y rebuildear basta. La referencia arrastra también dentro de una fórmula (`calc({label.font-size} * …)`), no solo suelta.

### Base UI — el motor de conducta

- `render` recibe un elemento de React: solo desde componentes **cliente**. Desde un Server Component el elemento no cruza al cliente (falla con «Element type is invalid»); ahí, `Button href`.

Todo comportamiento accesible complejo (menús, popovers, diálogos, tooltips, select, tabs, acordeón, switch, checkbox, radio) se construye sobre **`@base-ui/react`** (hasta v25.24.0, `@base-ui-components/react`: el rc que sus autores renombraron). **Radix queda prohibido** (`@radix-ui/*` no puede aparecer en `src/`): Base UI es su sucesor, de los mismos autores, y el DS no mezcla motores. Reglas:

- **`render`, nunca `asChild`.** Para poner las clases y handlers de un componente sobre otro elemento (un `Link` del router, un botón propio) se usa la prop `render` de Base UI o el hook `useRender` (`@base-ui/react/use-render`). `Button` lo expone como `render`.
- **Tres props para cambiar lo que se pinta, y cada una hace una sola cosa** (v51, D6.5): **`render` sustituye la raíz** del componente por otro elemento (un `Link` del router, un botón propio) con las clases y la conducta del DS; **`renderLink` pinta los enlaces internos** —los que el componente pone dentro, no su raíz— con la firma `(props: <Componente>RenderLinkProps) => ReactNode`, donde `props` son atributos de `<a>` que hay que reenviar **todos** (`renderLink={(props) => <Link {...props} />}`); **`as` cambia solo la etiqueta**, y su tipo es una unión cerrada de etiquetas con sentido (`ListItem`: `'li' | 'div'`; `DescriptionTerm`: `'dt' | 'div'`), nunca `React.ElementType`. No hay `linkComponent` (era el `renderLink` de `Pagination`, `PrevNextNav` y `CalendarRoster`; retirado en la v53). Ojo: `renderLink` es una función y no cruza de un Server Component a uno de cliente; quien lo pase lo hace desde un fichero de cliente.
- **Estados por atributos de Base UI** en el CSS: `[data-open]` / `[data-closed]` en popups, `[data-popup-open]` en triggers, `[data-highlighted]`, `[data-checked]`, `[data-disabled]`. Nada de `[data-state="…"]`.
- **Posicionamiento**: `Portal` → `Positioner` (side, align, sideOffset) → `Popup`. La variable `--transform-origin` la pone el Positioner.
- Los `renderLink` que recibe un menú deben propagar **todas** las props que les llegan: el motor inyecta rol, tabIndex y handlers de teclado en el enlace.
- **`className` en un componente con portal** (D29): va al **disparador** cuando lo pinta el componente (`ContextMenu`, `Select`, `OrgSwitcher`, `UserMenu`, `AppLauncher`, `DatePicker`, `MultiSelect`, `Autocomplete`, `NotificationPanel`, `ColorPicker` con su muestra…: el nodo que se queda en su sitio), y al **panel** cuando el disparador lo trae el consumidor (`Menu`, `Popover`, `Tooltip`, `Modal`, `Sheet`, `ColorPicker` con `trigger` o `anchor`…: el disparador ya lleva sus clases), o cuando no hay disparador (`ConfirmDialog`, controlado como `Modal`). No se añade `popupClassName`: el panel se personaliza con tokens. El JSDoc de cada `className` lo dice.

### Textos de componente — siempre del catálogo, nunca cableados

Todo texto que un componente emita **por su cuenta** (no vía `children` ni vía sus datos) sale del
**catálogo de textos** (`BrandMessagesProvider`, `@studiolxd/brand/messages`) y admite una prop
opcional que lo anula en ese uso. Aplica igual a `aria-label`, a texto para lectores de pantalla y
a texto visible. El orden de resolución es **prop → catálogo → castellano de respaldo** (D5):

```tsx
// ✗ Incorrecto — el consumidor multiidioma no puede traducirlo
<button aria-label="Página siguiente">

// ✗ Incorrecto — el castellano escrito en el componente se salta el catálogo y el aviso
function Pagination({ nextLabel = 'Página siguiente' }: PaginationProps) { … }

// ✓ Correcto
import { paginationEs } from '../../messages/es/pagination';

function Pagination({ nextLabel }: PaginationProps) {
  const t = useBrandMessages('pagination', paginationEs);
  return <button aria-label={t('next', nextLabel)}>;
}
```

- **Cuando falta un texto, no lanza**: sale el castellano que lleva el paquete y, en desarrollo
  (`process.env.NODE_ENV !== 'production'`), un `console.warn` **una vez por clave**:
  «@studiolxd/brand: falta «ns.key» en el catálogo; sale en castellano.». En producción, nada.
- **El castellano vive en `src/stories/messages/es/<espacio>.ts`**, un fichero por espacio, y cada
  componente importa **solo el suyo** y lo pasa como segundo argumento de `useBrandMessages`. Así
  el respaldo de un componente que una app no importa no viaja en su bundle. El catálogo ensamblado
  (`messages/brandMessagesEs.ts`) **no lo importa ningún código del paquete** —si lo hiciera, el
  build compartiría los 88 espacios entre todas las entradas—; lo usan el Storybook (el fixture lo
  reexporta) y los tests. Lo vigila `BrandMessages.test.ts`.
- **`BrandMessages` es todo opcional** (espacios y claves, a cualquier profundidad); el modo
  estricto es **`CompleteBrandMessages`** (todo obligatorio), que la app usa con `satisfies`. Una
  **clave nueva entra siempre opcional** para las apps: se declara en la interfaz del espacio, junto
  al componente, se añade su castellano en `es/` y su inglés en `.storybook/brandMessagesFixtureEn.ts`
  (los dos son `CompleteBrandMessages`, así que si falta uno no compila).
- **El correo sigue sin leer el proveedor**: sus textos son props obligatorias y sin default
  castellano (§ «El correo»).
- Nombres de las props de anulación: `<cosa>Label` para etiquetas y textos cortos, `<cosa>Message`
  para mensajes, `<cosa>Error` para errores, `<cosa>Hint`/`<cosa>Placeholder` para pistas.
- Si el texto interpola un valor, la clave y la prop son una **función**: `pageLabel?: (page: number) => string`.
- Las **listas** de opciones se traducen pasando la lista entera (`pageSizeOptions`,
  `legendItems`), no con una prop de texto por elemento.
- El JSDoc de la prop dice de qué clave del catálogo sale el texto cuando falta.
- Meses, días y formatos de fecha **no** son textos del catálogo: van por `locale` (default `'es-ES'`)
  delegando en `Intl`.

Documentado para los consumidores en `src/stories/foundations/Internacionalizacion.mdx`, que lleva
la tabla de componentes con props de texto — actualizarla al añadir props nuevas.

### Nombres de props — forma, color, estado y talla (v51)

- **`variant` es la forma; `tone` es el color.** `variant` decide la maqueta o el dibujo (`Button primary|outline|ghost|text`, `Card default|square|split`); el color o la intención va SIEMPRE en `tone` (`Tag`, `Alert`, `Banner`, `NumberBadge`, `ProgressBar`, `Card`, `StepMarker`, `Text`…). Nunca `color` ni `variant` para un color. Los tipos se llaman igual: `<Componente>Tone`, `<Componente>Variant`.
- **`error` es un estado; `destructive`, una acción.** Un tono que pinta algo que ha fallado se llama `error` (nunca `danger`). `destructive` queda para lo que **hace** perder algo: `Button destructive`, el ítem de menú, `ConfirmDialog`, y el `Text tone="destructive"` que en la descripción de una confirmación avisa de lo que se borra.
- **Las tallas se escriben con la escala `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`**, nunca con palabras (`small`, `default`, `large`, `xxl`). La talla por defecto es `md`. Los **títulos** no usan esa escala: van con los números de la escala de texto (`Heading size={1…10}`, `--text-size-N`).
- **Un renombrado conserva el nombre viejo como alias obsoleto durante un major**: el tipo viejo y la prop vieja llevan `@deprecated` en el JSDoc, siguen funcionando y avisan una vez en desarrollo con `warnDeprecated(componente, viejo, nuevo)` (`src/stories/constants/env.ts`); se retiran en el major siguiente. En nativo, `@available(*, deprecated, renamed:)` en Swift y `@Deprecated(ReplaceWith(…))` en Kotlin, y la ficha de paridad los declara en `deprecated` (prop) o `deprecatedValues` (literal), ver `native/parity/README.md`.

### Accesibilidad — VisuallyHidden

Para texto que debe ser leído por lectores de pantalla pero invisible visualmente, usar el átomo `<VisuallyHidden>` en lugar de `className="visually-hidden"` directamente:

```tsx
// ✓ Correcto
<VisuallyHidden>Descripción para lectores de pantalla</VisuallyHidden>

// ✗ Evitar en componentes nuevos
<span className="visually-hidden">...</span>
```

Excepciones — **cuando la receta tiene que ir sobre un elemento que ya existe**, porque el
`<span>` envolvente de `VisuallyHidden` rompería algo. Son estas cinco, y no se amplían sin
apuntarlas aquí:

- `Label` aplica `visually-hidden` sobre el propio `<label>` cuando `hidden={true}`: lo que se
  oculta es la etiqueta entera, no un texto dentro de ella.
- `StarRating` la aplica sobre cada `<input type="radio">`: envolverlo en un `<span>` rompería
  la relación `<label>`↔`<input>` de la que vive el control.
- `Table` la aplica sobre el `<caption>`: el modelo de contenido de `<table>` no admite un
  `<span>` ahí.
- `CommandPalette` copia la receta en `.command-palette__empty:empty`, sobre el nodo de
  «sin resultados» que Base UI (`Autocomplete.Empty`) monta siempre como región viva
  (`role="status"`) y solo rellena cuando la lista queda vacía. Se oculta **solo mientras está
  vacío**, para que no ocupe sitio; `VisuallyHidden` lo ocultaría siempre, también cuando
  enseña el mensaje, y `display: none` lo sacaría del árbol de accesibilidad y el anuncio no
  llegaría.
- `Fieldset` la aplica sobre el propio `<legend>` con `legendHidden` (D69; `RecurrenceField` la
  usa con `labelHidden`): el `<legend>` tiene que ser el primer hijo del `fieldset` para nombrar
  el grupo, y un `<span>` envolvente rompería esa asociación.

El patrón común: si el nodo que hay que ocultar ya está fijado por el HTML (es el elemento del
componente, o su sitio en la tabla no admite otro), la clase va sobre él; en cualquier otro
caso, `<VisuallyHidden>`.

### Button como enlace

`Button` acepta prop `href?: string`. Cuando se pasa, renderiza `<a>` en lugar de `<button>`. El estado `disabled` en links añade `aria-disabled="true"` y elimina el `href` (en lugar de `disabled` nativo, que no existe en `<a>`):

```tsx
<Button href="/contacto">Ir a contacto</Button>
<Button href="/contacto" external>Enlace externo</Button>
```

### Distribución SCSS

Las aplicaciones no-React reciben **solo los tokens SCSS** (`src/tokens/scss/`, vía los exports `./scss`, `./scss/legacy` y `./scss/{global,components,molecules}/*`), no los componentes ni el CSS de componentes. El CSS de componentes (clases BEM) es un detalle de implementación interno de React y no se expone. Los tokens SCSS tienen valores resueltos (`outputReferences: false`) para que puedan usarse sin dependencia de CSS custom properties.

## Tokens desde JavaScript

Los mismos JSON de `tokens/**` salen además a `src/tokens/tokens.json` (plataforma `js` de `sd.config.mjs`, formato `json/css-variables`): un mapa plano `{ '--nombre': 'valor' }` con los valores **ya resueltos**, con el mismo `transformGroup` que la plataforma css — así el JSON no puede desincronizarse del `:root` generado. Encima va `src/tokens/tokens.ts` (export `./tokens`) con `tokens`, `token()` y `tokenPx()`.

Es para consumidores que necesitan el valor **como dato** y no como CSS: el correo, un canvas, un PDF. Para estilar una página la respuesta sigue siendo el CSS — leer un token en JS para escribirlo inline se salta la cascada, el tema oscuro y la superficie pública.

Los `surface-dark-*` se filtran, igual que en SCSS: se publican con el nombre de su par claro y sobrescribirían la misma clave. Quien necesite los dos temas los deriva de los roles `*-on-dark`.

## El correo

`src/stories/email/` es el único rincón del repo cuyo medio no es un navegador, y de ahí salen todas sus rarezas. Las reglas propias, además de la ya citada (propiedades físicas):

- **Todo estilo va inline y resuelto.** No hay hoja de estilos ni custom properties: Outlook no resuelve `var()`. De ahí que los estilos sean objetos JS (`emailTheme.ts`) y no un `.css`.
- **El correo lee a la talla PÚBLICA, no a la de aplicación.** Un correo es parte pública de la suite, como la web y las páginas de acceso: cuerpo, título, letra menor y botón (talla `lg`) salen de la superficie de `SiteShell`. Como ese remapeo se genera en CSS y el correo no consume CSS, los tokens apuntan a los **tokens fuente** (`{site-shell.*}`, `{button.lg-*}`), nunca a los `--site-shell-*` ya remapeados. El ancho no sube con la talla: los 600px son del medio, no de la retícula.
- **`EmailButton` pinta el botón Y, debajo, la misma dirección en texto.** Son un solo componente para que viajen juntos: hay clientes que destrozan los botones y la gente reenvía correos, así que el enlace en texto es el plan B. Su prop `fallbackLabel` es **obligatoria y sin default castellano**, como los textos del pie de `EmailLayout` (`manageLabel`, `unsubscribeLabel`…), que tampoco tienen default: son las excepciones del correo, anotadas en Foundations › Internacionalización. El correo no lee el `BrandMessagesProvider`: va en el idioma de quien lo recibe y se renderiza fuera del árbol de la app, donde no hay proveedor. Además el correo vive en seis idiomas que conoce `mailer`, y hacerla obligatoria es lo que impide que una plantilla se deje el respaldo. La dirección va entera, en texto plano (no en un `<a>`), y con `word-break`/`word-wrap` — nunca `overflow`, que escondería justo lo que hay que copiar.
- **El botón del correo va a ancho completo (`{button.block-width}`), siempre y sin media query**: Outlook las ignora. Y sin padding horizontal — siendo de ancho completo lo mide la columna, así que el inset de `lg` solo estrecharía el texto (partía la etiqueta en dos líneas a 375px) y además obligaría a un `box-sizing` que el motor de Word no entiende.
- **`tokens/component/email.json` no sale a CSS ni a SCSS** —no hay CSS de correo que los consuma—; sale a `src/stories/email/emailTokens.ts`, generado por `pnpm build:tokens`, con los valores en píxeles absolutos. No editarlo a mano.
- **El correo va SIEMPRE en claro: no hay paleta oscura, pero se pide en capas que el cliente no lo pinte así** (el nuevo Outlook para Mac lo pintaba oscuro y dejaba el PNG del logotipo como un rectángulo blanco suelto). Las capas: `color-scheme: light only` (las dos `meta` del `<head>` y `:root` de la hoja), un `background-image: linear-gradient(c, c)` junto a cada `background-color` de fondo liso (`emailSolidBackground`), la `@media (prefers-color-scheme: dark)` que reafirma con `!important` los colores claros por clase, y los selectores `[data-ogsc]`/`[data-ogsb]` de Outlook.com. Las clases `email-*` (`emailClassNames`) no dan estilo —todo sigue inline—: son el gancho de esas reglas, que salen de una sola tabla (`forcedLight` en `emailTheme.ts`) con los tokens de siempre; ningún color nuevo. Sigue sin poder impedir que Outlook Windows clásico o Gmail Android inviertan por su cuenta: ahí la red es el blanco horneado del logotipo. El `alt` del logotipo es siempre «Studio LXD» (`emailLogo.alt`): la imagen es esa, la mande la app que la mande. Lo vigilan `EmailLayout.test.tsx` y `EmailPrimitives.test.tsx`.
- **La hoja de estilos del correo es solo lo que no cabe en un atributo `style`**: `a:hover` y las capas de modo claro de arriba. Todo lo demás va inline.
- **El correo lleva su propia copia de la fuente, con nombre versionado** (`dist/assets/email/google-sans-flex-normal-latin-v1.woff2`, generada por `pnpm build:email-assets`), aunque sea idéntica byte a byte a la de la web. No se deduplica: Gmail cachea de forma inmutable lo que descarga, así que un cambio de la fuente solo llega a los correos ya enviados con un nombre nuevo (`-v2`), y ese ciclo es del host de assets del correo, no del de la web. Lo mismo vale para `logo-vN.png`.
- **`react-email` es un peer opcional** y va en los externals de `vite.lib.config.ts`. Radix sigue prohibido; esta es la única otra dependencia de comportamiento del repo, y solo para el correo.

Las **plantillas concretas** (verificar el correo, restablecer la contraseña…) son producto y viven en `@slxd/mailer`, no aquí.

## Nativo (iOS y Android)

Brand tiene también versiones nativas: **SwiftUI** (iOS 17 y macOS 14, paquete SwiftPM `StudiolxdBrand`) y **Jetpack Compose** (Android, `com.github.studiolxd:brand`, minSdk 26). Guía completa en `native/README.md`.

- **Solo se porta lo que una app nativa pide.** Nunca el catálogo entero: un componente se porta cuando una app nativa lo necesita, y entra con su ficha de paridad, sus pruebas y sus capturas. La primera consumidora es Homenize.
- **Dónde vive.** Todo en `native/` (`apple/` para Swift, `android/` para Gradle, `parity/` para las fichas), salvo lo que las herramientas exigen en la raíz: `Package.swift` (SwiftPM) y `jitpack.yml` (JitPack). Nada nativo se genera nunca en `src/tokens/`, que sí se publica.
- **Lo nativo NUNCA va a npm.** Se distribuye por git (tag `vX.Y.Z` para SwiftPM y JitPack). `package.json#files` no se toca para incluirlo, y `pnpm release:check` lo vigila con `npm pack --dry-run`. Los tokens y las fuentes nativos se commitean regenerados, como `dist/`: `release:check` falla si `git status -- native` queda sucio tras el build.
- **Tokens.** Salen de los mismos JSON de `tokens/` con Style Dictionary (plataformas `swift` y `kotlin` de `sd.config.mjs`, formatos en `sd.formats.mjs`); `pnpm build:tokens` regenera `native/apple/Sources/StudiolxdBrand/Tokens/BrandTokens.swift` y `native/android/brand/src/main/kotlin/com/studiolxd/brand/tokens/BrandTokens.kt`, **que no se editan a mano**. Los de componente de Swift salen a `native/apple/Sources/StudiolxdBrand/Tokens/BrandComponentTokens.swift` (un `enum Brand<Grupo>Tokens` por grupo de `NATIVE_COMPONENT_GROUPS` en `sd.formats.mjs`, con los `surface-dark-*` como `Color` dinámico o `BrandSchemeValue`): **al portar un componente, el grupo se añade a esa lista** y se regenera; los de Kotlin llegan con los componentes de Android. La regla «token first» rige igual: un componente nativo no lleva un color, medida o duración escritos a mano (lo que React escribe en el CSS sin token se copia y se anota en `differences` de la ficha).
- **Tocar un componente que tiene versión nativa obliga a actualizar las TRES implementaciones** —React, SwiftUI y Compose—, **su ficha de paridad** (`native/parity/components/<Componente>.json`), **sus capturas y su pareja con Storybook** (`native/apple/Comparisons/<Componente>/`), todo **en el mismo commit**. Las props que son unión de literales (`variant`, `size`, `tone`…) tienen en nativo enums con exactamente los mismos casos: `pnpm native:parity` y las pruebas de paridad de cada plataforma lo comprueban (`native/parity/README.md`).
- **Comandos.** `swift build && swift test` (raíz, macOS), `xcodebuild test -scheme StudiolxdBrand -destination 'platform=iOS Simulator,name=…'` (iOS) y `./gradlew build` en `native/android` (compila, prueba y verifica las capturas de Paparazzi). `pnpm release:check -- --with-native` los encadena. Android pide JDK 21 (Gradle lo localiza solo: con el JDK 26 de esta máquina no compilan Gradle ni AGP) y el SDK en `native/android/local.properties` (no versionado).

## Storybook

### Nomenclatura
- Nombres técnicos (títulos de categoría, exports, props) en inglés. Prosa MDX en castellano.
- Categorías: `Atoms/`, `Molecules/`, `Organisms/`, `Sections/`, `Templates/`, `Pages/`, `Email/`.
- `Email/` es categoría propia y no un peldaño del Atomic Design: sus piezas no se combinan con las de la web ni se ven en un navegador. Sus stories se miran en un `<iframe>` (`EmailPreview`), que es lo más parecido a un cliente de correo.
- Distinción `Templates/` vs `Pages/`: Templates son layouts reutilizables con contenido variable (Project, Legal). Pages son instancias únicas con contenido real no replicable (Home).

### Imports
Importar siempre desde `@storybook/react-vite`, nunca desde `@storybook/react`:
```ts
// ✓ Correcto
import type { Meta, StoryObj } from '@storybook/react-vite';

// ✗ Incorrecto
import type { Meta, StoryObj } from '@storybook/react';
```

### Stories de dark mode y superficie oscura

**No se crean stories «en oscuro» de un componente.** Chromatic fotografía **cada** story en las dos superficies con dos modos (`claro` y `oscuro`, declarados en `parameters.chromatic.modes` de `.storybook/preview.tsx` desde `src/stories/utils/chromaticModes.ts`), y el switcher de fondos de Storybook enseña lo mismo en local: el decorator global `withSurface` lee el global `backgrounds` y activa el tema. Duplicar la story solo duplica la captura. Se borraron 110 stories así el 2026-09-12.

Solo se hace story oscura cuando el oscuro **cambia el componente**, y entonces se cuenta en su texto:

- una **prop** lo pinta (`AuthPage surface="dark"`, `Container surface="dark"`): es una story de esa prop, no de la superficie;
- una **variante invierte** (`Tag`/`NumberBadge`/`ProgressBar` primary, `Switcher`, `Tooltip`, `StepMarker`);
- un **relleno autocontenido NO cambia** y eso es lo que hay que enseñar (`Alert`/`Toast`/`Banner`/`Card`);
- es un **test** (`Test — …` con `tags: ['!dev']`) que comprueba valores oscuros.

Esa story fuerza el oscuro con `parameters.surface` y apaga el modo claro, que daría la misma captura:

```ts
import { SOLO_OSCURO } from '../../utils/chromaticModes';

export const SuperficieOscura: Story = {
  name: 'En superficie oscura',
  parameters: { surface: 'dark', chromatic: SOLO_OSCURO },
};
```

Al revés, lo que no tiene superficie oscura apaga el modo oscuro en su `meta` con `parameters: { chromatic: SOLO_CLARO }`: el correo (`Email/*`, ver § «El correo») y la tarjeta social (`Foundations/Tarjeta social`), que es una imagen de colores fijos.

`withSurface` no envuelve la story en un `<div class="surface-dark">`: eso deja fuera los portales (Popover, Menu, Tooltip, Modal, Select renderizan en `document.body`, fuera del árbol de la story). En su lugar pone `data-theme="dark"` en `document.documentElement` (con `useEffect`, limpiando el atributo al desmontar o al volver a claro) — las custom properties `surface-dark-*` cascadean por herencia a cualquier descendiente del `<html>`, portales incluidos, y `body` ya pinta su propio fondo/color desde esos tokens (`base.css`), así que el lienzo del canvas queda coherente sin div adicional. En la página de **docs** sí acota el oscuro a un contenedor `.surface-dark` por story, para no teñir a las demás.

Nunca con estilos inline: no usar `<div className="surface-dark" style={{ background: … }}>` ni la utilidad `.bg-dark` en stories nuevas. Si lo que se enseña es la banda en sí (no el componente sobre ella), `Container surface="dark"` dentro del `render` sigue siendo válido.

## TypeScript

Strict mode (`tsconfig.app.json`). Sin locals ni parámetros sin usar — el build falla si hay violaciones. Target ES2023, module resolution `bundler`.

## ESLint

ESLint 9 flat config (`eslint.config.js`). TypeScript, React Hooks, React Refresh y Storybook. Ignora `dist/`.

## Versionado

El paquete sigue **semver** y se distribuye por el **registro de npm** (cada versión lleva además su tag de git `vX.Y.Z`). Los consumidores instalan una versión del registro: **las 10 apps de la suite slxd** (monorepo `/Users/suvi/Dev/slxd`, por el catálogo de pnpm; desde v14 consume este paquete en lugar de su copia `@slxd/ui`, ya retirada), learn-app, rubik y keycloakify-starter (las tres pasaron del tag de git al registro el 2026-10-03, con la v49.18.0), además de la web y 360. Un breaking aquí rompe a todos al hacer bump: majors con cuidado.

Consumir por tag de git (`github:studiolxd/brand#vX.Y.Z`) ya no se usa: cada `pnpm install` bajaba de codeload un tarball de 6 MB con el repo entero y obligaba a mantener en `allowBuilds` una entrada por URL de tarball. Dos detalles del lado del consumidor, con pnpm 11:

- **`minimumReleaseAgeExclude: ['@studiolxd/brand']`** en su `pnpm-workspace.yaml`. pnpm 11 bloquea por defecto las versiones recién publicadas, y la nuestra casi siempre lo es al subirla. Se excluye el paquete entero, no `@studiolxd/brand@X.Y.Z`: atado a la versión, haría falta una entrada nueva en cada bump.
- **Un peer que pasa a opcional sigue en el lockfile** de quien ya lo tenía resuelto (pnpm reutiliza la resolución). Para que desaparezca: `pnpm remove @studiolxd/brand && pnpm add @studiolxd/brand@^X.Y.Z`.

### Reglas

- **patch** (`0.1.0` → `0.1.1`): bug fixes, regeneración de dist, ajustes de tokens que no cambian la API.
- **minor** (`0.1.0` → `0.2.0`): nuevos componentes, nuevas props, nuevas variantes, nuevos tokens.
- **major** (`0.2.0` → `1.0.0`): breaking changes — props renombradas/eliminadas, clases BEM renombradas, tokens eliminados.

### Dónde está la credencial de npm

El token para subir el paquete al registro vive en
**`~/.config/slxd/npm-studiolxd.env`** (`NPM_TOKEN`, fuera del repo, 0600),
junto al resto de secretos de trabajo. Es un token granular con permiso de
lectura y escritura sobre el scope `@studiolxd`.

```sh
set -a; . ~/.config/slxd/npm-studiolxd.env; set +a
```

**Publicar son dos pasos, y el segundo lo da una persona.** `pnpm release:npm`
(`scripts/publish-npm.mjs`) no publica: hace `npm stage publish`, que sube el
paquete a un **área de preparación** y **difiere la prueba de presencia** (el
segundo factor) a un momento posterior. El paquete queda subido y a la espera, y
**no existe en el registro** hasta que alguien lo aprueba con su propia sesión y
su segundo factor. El script lee el fichero de arriba, escribe un `.npmrc`
temporal, sube el stage, lo borra, y termina imprimiendo el **identificador del
stage** bien visible: sin él no se puede aprobar.

Va **después de `release:check` y del tag**, nunca antes: lo que se sube es lo
que ya pasó la puerta de calidad.

```sh
pnpm release:npm                 # el agente: sube el stage y escupe el stage-id
npm stage approve <stage-id>     # una persona, con su sesión y su 2FA
```

Aprobar también se puede desde npmjs.com, en el área de paquetes preparados.

**Antes de aprobar**, las órdenes de inspección y de retirada — la forma de
mirar o quitar lo subido **mientras todavía no existe en el registro**, que es
justo lo que no se podía hacer publicando directo:

| Orden | Para qué |
| --- | --- |
| `npm stage list [<pkg>@<versión>]` | Qué hay subido a la espera, y su `stage-id` |
| `npm stage view <stage-id>` | El detalle de un stage concreto |
| `npm stage download <stage-id>` | Baja el tarball para inspeccionarlo antes de aprobar |
| `npm stage reject <stage-id>` | Lo retira: la versión nunca llega a existir |

> **El token ya NO tiene que ser de tipo «Automation».** El flujo anterior
> publicaba directo y por eso necesitaba un token que se saltara el 2FA: uno
> normal cortaba con `EOTP` pidiendo un código por navegador, que un script no
> puede teclear. Con `npm stage publish` el segundo factor lo pone quien aprueba,
> así que basta un token granular de lectura y escritura sobre el scope. Y
> conviene: npm avisa en su propia salida de que **los tokens que se saltan el
> 2FA están siendo restringidos**
> (gh.io/npm-gat-bypass2fa-deprecation), o sea que el camino del «Automation»
> tiene fecha de caducidad. Corregido el 2026-09-15 al publicar la v38.17.0, que
> es donde se vio que la respuesta buena era esta y no generar otro token.

### Flujo al publicar cambios

1. Actualizar `"version"` en `package.json` según el tipo de cambio y añadir la entrada correspondiente en `CHANGELOG.md`.
2. `pnpm release:check` en verde (añadir `-- --with-stories` cuando haya Chromium disponible). El script regenera `dist/` (`build:all`) y falla si `dist/` no queda en sync — commitear el `dist/` regenerado forma parte de este paso, no del siguiente.
3. Commit con mensaje que refleje el cambio (ej. `feat: add plain type to List atom`), incluyendo `dist/` si `release:check` lo regeneró.
4. Crear tag anotado y push:
   ```bash
   git tag -a v<version> -m "v<version>"
   git push origin main --tags
   ```
5. Subir el paquete al área de preparación: `pnpm release:npm`. **No publica**:
   deja el stage a la espera y escupe su `stage-id`.
6. Aprobarlo a mano, con sesión y segundo factor: `npm stage approve <stage-id>`
   (o desde npmjs.com). Hasta aquí la versión no existe en el registro, así que
   este es el último momento para mirarla (`npm stage view`/`download`) o
   retirarla (`npm stage reject`). Ver § «Dónde está la credencial de npm».
7. Desplegar el Storybook: `pnpm deploy:storybook` (`scripts/deploy-storybook.mjs`).
   Construye la imagen en el VPS D por el contexto Docker `vps-slxd` (amd64; el Mac
   es arm64), sube `latest` y `vX.Y.Z` a GHCR y recrea el servicio `brand` del
   compose `/root/studiolxd_brand` (`docker compose up -d --no-deps --pull never`).
   Se niega a correr con el árbol sucio, sin el tag `v<version>` en `HEAD` o sin el
   contexto `vps-slxd`; `--dry-run` imprime los comandos sin ejecutar nada. Host,
   contexto, ruta e imagen: constantes en `scripts/lib/deploy-storybook.mjs`
   (sobrescribibles con `STORYBOOK_DEPLOY_*`). Después, `https://brand.studiolxd.com`
   tiene que responder 200 con un `last-modified` nuevo.

> **`main` puede ir por delante del último tag.** Un push a `main` sin tag no publica nada: las apps instalan del registro de npm, y Swift Package Manager y JitPack resuelven por tag. Lo que esté en `main` sin publicar va en el CHANGELOG bajo `## [Sin publicar]` hasta que se saque la versión (pasos 1–6). Lo que no se empuja nunca es un `main` con `release:check` en rojo. Esta regla sustituye a la de la época de los tags de git («cada push a `main` con cambios funcionales lleva tag»), cuando un consumidor podía leer `main` directamente.
>
> **Cada sesión trabaja en su rama o su worktree, no sobre `main`.** Sale del `main` empujado y se fusiona al terminar. Dos sesiones sobre el mismo `main` se pisan: el 2026-10-03 una edición del `CLAUDE.md` cayó en medio de un merge a medias de otra sesión, con un conflicto en `CHANGELOG.md` pendiente, y hubo que esperar a que lo cerrara para poder commitear.

> **CI:** `.github/workflows/ci.yml` corre lint, `tsc -b`, `pnpm test` y `native:parity` en cada push a `main` y en cada pull request. Es una red, no la puerta: no regenera `dist/`, no corre stories ni compila nativo, así que `release:check` sigue siendo obligatorio antes del tag.
>
> **Propuesta pendiente (no instalada):** un hook `pre-push` que rechace el push de un tag `vX.Y.Z` si `git status --porcelain -- dist` no está limpio en ese commit, como red de seguridad adicional a correr `release:check` a mano. No se instala aquí — requiere decidir dónde vive (`.husky/`, `simple-git-hooks`, script propio) y si se quiere obligatorio para todo el equipo.
