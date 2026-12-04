'use client';

import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Button } from '../../atoms/Button/Button';
import { Heading } from '../../atoms/Heading/Heading';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '../Table/Table';
import { Alert } from '../Alert/Alert';
import { VisuallyHidden } from '../../atoms/VisuallyHidden/VisuallyHidden';
import { clockEntryMinutes, clockedMinutes, isClockRunning, type ClockEntry } from './clockDuration';
import { useBrandMessages } from '../../messages/BrandMessagesContext';
import { clockWidgetEs } from '../../messages/es/clockWidget';
import './ClockWidget.css';

export type { ClockEntry } from './clockDuration';

/**
 * El estado del día. `working` es el único en el que se ficha: en los otros
 * tres el widget enseña por qué no hay nada que fichar y no pinta el botón.
 */
export type ClockWidgetDayState = 'working' | 'non-working' | 'vacation' | 'absence';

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
  /** El pie del widget: el enlace al histórico de fichajes, por ejemplo. */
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
 * El reloj corre solo mientras haya un tramo abierto —un tic por segundo— y se
 * para al cerrarlo. `now` lo congela, que es lo que hacen los tests y las
 * capturas de regresión visual.
 */
export const ClockWidget = forwardRef<HTMLElement, ClockWidgetProps>(function ClockWidget({
  entries,
  date,
  dayState = 'working',
  onClockIn,
  onClockOut,
  pending = false,
  disabled = false,
  error,
  now,
  locale = 'es-ES',
  timeZone,
  headingLevel = 2,
  showEntries = true,
  elapsedLabelHidden = false,
  blockActions = false,
  footer,
  titleLabel,
  clockInLabel,
  clockOutLabel,
  pendingLabel,
  elapsedLabel,
  notStartedLabel,
  dayStateLabel,
  formatDuration,
  className,
  ...rest
}, ref) {
  const t = useBrandMessages('clockWidget', clockWidgetEs);
  const running = isClockRunning(entries);

  // Un tic por segundo, y solo mientras el turno esté abierto y nadie haya
  // congelado el reloj: un widget cerrado no tiene nada que recontar.
  const live = running && now === undefined;
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);

  const instant = now ?? new Date(tick);

  const hora = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone });
  const duracion = (minutes: number) => {
    const write = formatDuration ?? t('durationValue');
    return write(Math.floor(minutes / 60), minutes % 60);
  };

  const totalMinutes = clockedMinutes(entries, instant);
  const working = dayState === 'working';

  const estado: ReactNode = dayStateLabel ?? (working
    ? null
    : t(dayState === 'vacation' ? 'vacation' : dayState === 'absence' ? 'absence' : 'nonWorking'));

  return (
    <section
      ref={ref}
      className={['clock-widget', className].filter(Boolean).join(' ')}
      {...rest}
    >
      <div className="clock-widget__header">
        <Heading level={headingLevel}>{t('title', titleLabel)}</Heading>
        {date ? <p className="clock-widget__date">{date}</p> : null}
        {estado ? (
          <p className="clock-widget__status">
            <span
              className={['clock-widget__dot', running ? 'clock-widget__dot--open' : ''].filter(Boolean).join(' ')}
              aria-hidden="true"
            />
            {estado}
          </p>
        ) : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {working ? (
        <>
          {/* Sin ningún tramo hoy no hay cifra que dar: «0 min» se leería
              como un dato (has trabajado cero minutos) cuando lo que pasa es
              que todavía no se ha empezado. Con algún tramo, aunque sume 0,
              se ve la duración: ese cero sí es un dato. */}
          {entries.length === 0 ? (
            <p className="clock-widget__not-started">{t('notStarted', notStartedLabel)}</p>
          ) : (
            /* `role="timer"` no anuncia cada segundo: el lector de pantalla lo
               lee cuando el usuario llega, no cada vez que cambia. */
            <p className="clock-widget__elapsed">
              <span className="clock-widget__elapsed-value" role="timer">{duracion(totalMinutes)}</span>
              {elapsedLabelHidden ? (
                <VisuallyHidden>{t('elapsed', elapsedLabel)}</VisuallyHidden>
              ) : (
                <span className="clock-widget__elapsed-label">{t('elapsed', elapsedLabel)}</span>
              )}
            </p>
          )}

          {running && onClockOut ? (
            <p className="clock-widget__actions">
              <Button type="button" variant="outline" destructive block={blockActions} disabled={pending || disabled} onClick={onClockOut}>
                {pending ? t('pending', pendingLabel) : t('clockOut', clockOutLabel)}
              </Button>
            </p>
          ) : null}

          {!running && onClockIn ? (
            <p className="clock-widget__actions">
              <Button type="button" variant="primary" block={blockActions} disabled={pending || disabled} onClick={onClockIn}>
                {pending ? t('pending', pendingLabel) : t('clockIn', clockInLabel)}
              </Button>
            </p>
          ) : null}

          {showEntries && entries.length > 0 ? (
            <Table caption={t('entries')} size="sm">
              <TableHead>
                <TableRow>
                  <TableHeader>{t('in')}</TableHeader>
                  <TableHeader>{t('out')}</TableHeader>
                  <TableHeader>{t('duration')}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>{hora.format(entry.start)}</TableCell>
                    <TableCell>{entry.end ? hora.format(entry.end) : t('running')}</TableCell>
                    <TableCell>{duracion(clockEntryMinutes(entry, instant))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {entries.length > 1 ? (
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={2}>{t('total')}</TableCell>
                    <TableCell>{duracion(totalMinutes)}</TableCell>
                  </TableRow>
                </TableFooter>
              ) : null}
            </Table>
          ) : null}
        </>
      ) : null}

      {footer ? <div className="clock-widget__footer">{footer}</div> : null}
    </section>
  );
});
