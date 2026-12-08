import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { type ClockEntry } from './clockDuration';
import './ClockWidget.css';
export type { ClockEntry } from './clockDuration';
/**
 * El estado del día. `working` es el único en el que se ficha: en los otros
 * tres el widget enseña por qué no hay nada que fichar y no pinta el botón de
 * fichar. Si en uno de ellos llegan tramos (una interrupción de la desconexión
 * en un día no laborable), la cifra y la tabla salen igual que en `working`.
 */
export type ClockWidgetDayState = 'working' | 'non-working' | 'vacation' | 'absence';
/**
 * El tono del punto de la línea de estado. `active`: algo está en curso (el
 * turno, una pausa, una espera, una interrupción de la desconexión) y el punto
 * se enciende con el verde de acierto. `neutral`: no pasa nada que corra (un
 * día no laborable, unas vacaciones) y el punto va con la línea del sistema.
 */
export type ClockWidgetStatusTone = 'active' | 'neutral';
/**
 * La acción principal que la app pone en el sitio del botón de fichar: la que
 * cierra lo que está en curso («Terminar la interrupción», «Reanudar la
 * jornada»). Con ella el widget no pinta «Fichar entrada» ni «Fichar salida».
 */
export interface ClockWidgetPrimaryAction {
    /** El texto del botón, ya traducido. */
    label: string;
    /** Se llama al pulsar el botón. */
    onAction: () => void;
    /**
     * La acción hace perder algo o lo cierra: el botón va en `outline`
     * destructivo, como «Fichar salida». Default `false`: botón `primary`.
     */
    destructive?: boolean;
}
/**
 * Los textos del fichaje. Todo es **cromo**: el título del widget, los dos
 * botones, los encabezados de la tabla de tramos y cómo se nombran los tres
 * días en los que no se ficha. Las horas no pasan por aquí —son formato, y
 * salen de `locale` con `Intl`—, pero la **duración** sí: «2 h 14 min» se
 * escribe distinto en cada idioma, así que es una función del catálogo.
 */
export interface ClockWidgetMessages {
    /** Título del widget. */
    title: string;
    /** Botón que abre el turno. */
    clockIn: string;
    /** Botón que lo cierra. */
    clockOut: string;
    /** Lo que dice el botón mientras la acción está en vuelo. */
    pending: string;
    /** Etiqueta de la cifra grande: el tiempo trabajado hoy. */
    elapsed: string;
    /**
     * Lo que ocupa el sitio de la cifra cuando hoy no hay ningún tramo: en vez
     * de «0 min», una frase («No has fichado aún»).
     */
    notStarted: string;
    /** Nombre accesible de la tabla de tramos. */
    entries: string;
    /** Encabezado de la columna de entrada. */
    in: string;
    /** Encabezado de la columna de salida. */
    out: string;
    /** Encabezado de la columna de duración. */
    duration: string;
    /** Lo que se pone en la salida del tramo todavía abierto. */
    running: string;
    /** Etiqueta de la fila de total. */
    total: string;
    /** Un día no laborable. */
    nonWorking: string;
    /** Un día de vacaciones. */
    vacation: string;
    /** Un día de ausencia. */
    absence: string;
    /** Cómo se escribe una duración a partir de sus horas y sus minutos. */
    durationValue: (hours: number, minutes: number) => string;
    /**
     * Cómo se **dice** una duración, para el lector de pantalla: «2 horas 30
     * minutos», sin las abreviaturas de `durationValue` («2 h 30 min»), que un
     * lector deletrea o lee mal.
     */
    durationSpoken: (hours: number, minutes: number) => string;
    /**
     * La lectura de un tramo cerrado, como un solo elemento: «De 08:00 a 10:30,
     * 2 horas 30 minutos». Recibe las dos horas ya escritas y la duración ya
     * dicha (`durationSpoken`).
     */
    entryLabel: (start: string, end: string, duration: string) => string;
    /**
     * La lectura del tramo abierto: «Desde las 10:45, en curso, 1 hora 12
     * minutos». Recibe la hora de entrada ya escrita y la duración ya dicha.
     */
    entryRunningLabel: (start: string, duration: string) => string;
}
export interface ClockWidgetProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children' | 'onError'> {
    /** Los tramos del día, en orden. El que no tenga salida es el turno abierto. */
    entries: ClockEntry[];
    /**
     * El día, **ya escrito** («Jueves, 19 de septiembre»). El widget no formatea
     * fechas: eso es `Intl`, y sabe de idiomas y de husos.
     */
    date?: ReactNode;
    /** Estado del día. Default `working`: el único en el que se ficha. */
    dayState?: ClockWidgetDayState;
    /** Se llama al pulsar «fichar entrada». Sin él, el botón no se pinta. */
    onClockIn?: () => void;
    /** Se llama al pulsar «fichar salida». Sin él, el botón no se pinta. */
    onClockOut?: () => void;
    /** La acción está en vuelo: el botón se deshabilita y cambia de texto. */
    pending?: boolean;
    /** Deshabilita el botón sin que la acción esté en vuelo (sin permiso, fuera de horario…). */
    disabled?: boolean;
    /** Lo que falló al fichar. Se pinta como `Alert` de error, que ya se anuncia. */
    error?: ReactNode;
    /**
     * El instante contra el que se mide el turno abierto. **Sin él el reloj
     * corre solo**, un tic por segundo, mientras haya un tramo abierto. Pasarlo
     * lo congela: es lo que usan los tests y las capturas.
     */
    now?: Date;
    /** Locale de la hora de cada tramo. Default `'es-ES'`. */
    locale?: string;
    /** Zona horaria de la hora de cada tramo. Sin ella, la del navegador. */
    timeZone?: string;
    /** Nivel del título del widget. Default 2. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /**
     * Pinta el título del widget. Default `true`. Con `false` no se pinta ni
     * deja su hueco —para la pantalla que ya pone su propio título encima—, pero
     * sigue siendo el nombre accesible de la sección (`aria-label`, de
     * `titleLabel` o de `clockWidget.title`). Lo demás sale igual.
     */
    showTitle?: boolean;
    /** Enseña la tabla de tramos del día. Default `true`. */
    showEntries?: boolean;
    /**
     * Oculta a la vista la etiqueta de la cifra («Trabajado hoy») sin quitársela
     * al lector de pantalla, que la sigue leyendo junto a la cifra. Para una
     * pantalla cuyo título ya dice qué mide la cifra. Default `false`.
     */
    elapsedLabelHidden?: boolean;
    /**
     * El botón de fichar a todo el ancho del widget (`Button block`), como las
     * acciones en bloque de `Form`. Para el widget que es la pantalla entera en
     * un móvil. Default `false`: el botón mide su texto.
     */
    blockActions?: boolean;
    /**
     * Lo que hay que elegir **antes** de la acción —la modalidad (presencial o a
     * distancia) al fichar la entrada, por ejemplo—: se pinta justo encima del
     * botón de fichar o de `primaryAction`, con la separación de las demás piezas
     * del widget. Si no hay botón, no se pinta. Lo secundario, que se mira
     * después (el enlace al histórico), va en `footer`.
     */
    beforeActions?: ReactNode;
    /**
     * El pie del widget, debajo de todo: lo secundario, como el enlace al
     * histórico de fichajes. Lo que haga falta para la acción va en
     * `beforeActions`, encima del botón.
     */
    footer?: ReactNode;
    /**
     * Título del widget. Sin él, sale de `clockWidget.title`. Se llama
     * `titleLabel` y no `title` porque `title` ya es un atributo nativo de
     * `<section>` —el bocadillo del navegador— y el widget lo sigue reenviando.
     */
    titleLabel?: string;
    /** Texto del botón de entrada. Sin él, sale de `clockWidget.clockIn`. */
    clockInLabel?: string;
    /** Texto del botón de salida. Sin él, sale de `clockWidget.clockOut`. */
    clockOutLabel?: string;
    /** Texto del botón mientras la acción está en vuelo. Sin él, sale de `clockWidget.pending`. */
    pendingLabel?: string;
    /** Etiqueta de la cifra grande. Sin ella, sale de `clockWidget.elapsed`. */
    elapsedLabel?: string;
    /**
     * Lo que se pinta en el sitio de la cifra cuando hoy no hay ningún tramo.
     * Sin él, sale de `clockWidget.notStarted`.
     */
    notStartedLabel?: string;
    /** Texto del estado del día. Sin él, sale del espacio según `dayState`. */
    dayStateLabel?: ReactNode;
    /**
     * Lo que pasa ahora, en la línea del punto: «Trabajando», «En pausa», «En
     * espera», «A disposición», «Interrupción de la desconexión». Es una
     * **etiqueta corta, sin punto, sin horas**: la cifra dice cuánto lleva y la
     * tabla desde cuándo. Con ella la línea sale en cualquier `dayState`, también
     * en `working`, y gana a `dayStateLabel`. Sin ella, la línea es la de siempre:
     * solo en los días en los que no se ficha.
     */
    statusLabel?: string;
    /**
     * El tono del punto de la línea de estado. Sin él, `active` si hay un tramo
     * abierto y `neutral` si no, como hasta ahora.
     */
    statusTone?: ClockWidgetStatusTone;
    /**
     * La acción principal, en el sitio y con el estilo del botón de fichar
     * (`primary`, o `outline` destructivo con `destructive`; con `blockActions`,
     * `pending` y `disabled`). Se pinta en cualquier `dayState`, y con ella el
     * widget no pinta «Fichar entrada» ni «Fichar salida» aunque reciba
     * `onClockIn` u `onClockOut`.
     */
    primaryAction?: ClockWidgetPrimaryAction;
    /** Cómo se escribe una duración. Sin ella, sale de `clockWidget.durationValue`. */
    formatDuration?: (hours: number, minutes: number) => string;
}
/**
 * El fichaje del día: en qué estado está, cuánto se lleva trabajado y los
 * tramos ya fichados.
 *
 * **No ficha, ni sabe de permisos, ni de husos.** Recibe los tramos y llama a
 * `onClockIn`/`onClockOut`; quien lo usa decide qué pasa después y le vuelve a
 * pasar los tramos. Tampoco decide si hoy se trabaja: eso llega en `dayState`.
 *
 * **Lo que está en curso se cuenta con tres piezas**: la línea del punto
 * (`statusLabel`, qué pasa ahora), la cifra (cuánto lleva) y la tabla (los
 * tramos y desde cuándo). La acción que lo cierra va en `primaryAction`, en el
 * sitio del botón de fichar.
 *
 * **Lo que se elige antes de fichar va encima del botón** (`beforeActions`: la
 * modalidad, presencial o a distancia); lo secundario, debajo de todo
 * (`footer`).
 *
 * El reloj corre solo mientras haya un tramo abierto —un tic por segundo— y se
 * para al cerrarlo. `now` lo congela, que es lo que hacen los tests y las
 * capturas de regresión visual.
 */
export declare const ClockWidget: import("react").ForwardRefExoticComponent<ClockWidgetProps & import("react").RefAttributes<HTMLElement>>;
