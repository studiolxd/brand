import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { fn } from 'storybook/test';
import { ClockWidget, type ClockEntry } from './ClockWidget';
import { Link } from '../../atoms/Link/Link';
import { Button } from '../../atoms/Button/Button';
import { SelectField } from '../SelectField/SelectField';
import { STORY_TODAY } from '../../utils/storyDate';
import { SOLO_OSCURO } from '../../utils/chromaticModes';

const meta = {
  title: 'Molecules/ClockWidget',
  component: ClockWidget,
  parameters: { layout: 'padded' },
  args: { onClockIn: fn(), onClockOut: fn() },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '28rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ClockWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ── Datos de ejemplo ──────────────────────────────────────────────────────
   El «hoy» del catálogo está congelado (`STORY_TODAY`, 15 de marzo de 2026 a
   las 10:00 UTC), así que las horas y el tiempo transcurrido no cambian de una
   captura a otra. Las stories pasan además `now` para no depender del tic. */

const AHORA = STORY_TODAY;
const a = (hh: number, mm: number) => new Date(Date.UTC(2026, 2, 15, hh, mm));

const DIA = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(AHORA);

const CERRADO: ClockEntry[] = [
  { id: '1', start: a(8, 2), end: a(9, 30) },
];

const ABIERTO: ClockEntry[] = [
  { id: '1', start: a(8, 2), end: a(9, 30) },
  { id: '2', start: a(9, 45), end: null },
];

const JORNADA: ClockEntry[] = [
  { id: '1', start: a(8, 2), end: a(9, 30) },
  { id: '2', start: a(9, 45), end: a(11, 58) },
  { id: '3', start: a(12, 40), end: a(15, 5) },
];

export const SinFichar: Story = {
  name: 'Sin fichar',
  args: { entries: [], date: DIA, now: AHORA, timeZone: 'UTC' },
};

export const TurnoAbierto: Story = {
  name: 'Turno abierto',
  args: { entries: ABIERTO, date: DIA, now: AHORA, timeZone: 'UTC' },
};

export const JornadaCerrada: Story = {
  name: 'Jornada cerrada',
  args: { entries: JORNADA, date: DIA, now: AHORA, timeZone: 'UTC' },
};

export const ConPie: Story = {
  name: 'Con pie',
  args: {
    entries: CERRADO,
    date: DIA,
    now: AHORA,
    timeZone: 'UTC',
    footer: <Link href="#mis-fichajes" tone="ink">Ver mis fichajes</Link>,
  },
};

/* ── Antes de la acción ─────────────────────────────────────────────────────
   Lo que hay que elegir para fichar —la modalidad, presencial o a distancia—
   va en `beforeActions`, encima del botón: se elige antes de pulsar. El pie
   (`footer`) queda para lo secundario, que se mira después. */

const MODALIDADES = [
  { value: 'presencial', label: 'Presencial' },
  { value: 'remota', label: 'A distancia' },
];

export const FicharEntradaConModalidad: Story = {
  name: 'Fichar entrada con modalidad',
  args: {
    entries: [],
    date: DIA,
    now: AHORA,
    timeZone: 'UTC',
    blockActions: true,
    beforeActions: <SelectField id="clock-widget-modalidad" label="Modalidad" options={MODALIDADES} defaultValue="presencial" />,
    footer: <Link href="#mis-fichajes" tone="ink">Ver mis fichajes</Link>,
  },
};

export const TestFicharEntradaConModalidad: Story = {
  name: 'Test — la modalidad va encima del botón, con la separación del widget',
  tags: ['!dev'],
  args: FicharEntradaConModalidad.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const widget = canvasElement.querySelector('.clock-widget')!;
    const antes = canvasElement.querySelector('.clock-widget__before-actions')!;
    const acciones = canvasElement.querySelector('.clock-widget__actions')!;
    const pie = canvasElement.querySelector('.clock-widget__footer')!;
    // En el orden de lectura: la modalidad, el botón y, al final, el pie.
    await expect(antes.nextElementSibling).toBe(acciones);
    await expect(antes).toContainElement(canvas.getByRole('combobox', { name: 'Modalidad' }));
    await expect(antes.compareDocumentPosition(pie) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // La misma separación que las demás piezas: el `gap` del widget, sin margen propio.
    const gap = parseFloat(getComputedStyle(widget).rowGap);
    await expect(gap).toBeGreaterThan(0);
    await expect(acciones.getBoundingClientRect().top - antes.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
  },
};

export const TestSinAccionesNoHayAntes: Story = {
  name: 'Test — sin botón, lo de antes de la acción no se pinta',
  tags: ['!dev'],
  args: {
    ...FicharEntradaConModalidad.args,
    dayState: 'vacation',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('.clock-widget__before-actions')).toBeNull();
    await expect(canvas.queryByRole('combobox')).not.toBeInTheDocument();
  },
};

/** Sin etiqueta visible: la pantalla ya dice qué mide la cifra. El lector la sigue leyendo. */
export const SinEtiquetaDeLaCifra: Story = {
  name: 'Sin etiqueta de la cifra',
  args: { entries: ABIERTO, date: DIA, now: AHORA, timeZone: 'UTC', elapsedLabelHidden: true, showEntries: false },
};

/** El botón a todo el ancho: el widget es la pantalla entera de un móvil. */
export const BotonAnchoCompleto: Story = {
  name: 'Botón a todo el ancho',
  args: { entries: [], date: DIA, now: AHORA, timeZone: 'UTC', blockActions: true },
};

/* ── Sin título ────────────────────────────────────────────────────────────
   La pantalla de fichaje del móvil pone su propio título («Fichar») y, en un
   día no laborable, su `EmptyState` encima; el widget, debajo, solo da la
   cifra y los tramos. `showTitle={false}` quita el título sin dejar su hueco:
   la sección sigue llamándose «Fichaje» para el lector de pantalla. */

/** Una interrupción de la desconexión ya terminada. */
const INTERRUPCION_TERMINADA: ClockEntry[] = [{ id: 'i', start: a(9, 26), end: a(9, 58) }];

/**
 * Sin título y sin acciones: la pantalla ya dice dónde se está («Fichar») y
 * que hoy no se trabaja; el widget solo enseña lo que se ha fichado.
 */
export const SinTitulo: Story = {
  name: 'Sin título',
  args: {
    entries: INTERRUPCION_TERMINADA,
    now: AHORA,
    timeZone: 'UTC',
    showTitle: false,
    onClockIn: undefined,
    onClockOut: undefined,
  },
};

export const TestSinTitulo: Story = {
  name: 'Test — sin título no queda hueco y la sección conserva su nombre',
  tags: ['!dev'],
  args: SinTitulo.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('heading')).not.toBeInTheDocument();
    const region = canvas.getByRole('region', { name: 'Fichaje' });
    // La cifra es lo primero: empieza donde empieza el widget.
    const cifra = canvasElement.querySelector('.clock-widget__elapsed')!;
    await expect(cifra.getBoundingClientRect().top).toBe(region.getBoundingClientRect().top);
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
};

export const DiaDeVacaciones: Story = {
  name: 'Día de vacaciones',
  args: { entries: [], date: DIA, dayState: 'vacation', now: AHORA, timeZone: 'UTC' },
};

export const ConError: Story = {
  name: 'Con error',
  args: {
    entries: ABIERTO,
    date: DIA,
    now: AHORA,
    timeZone: 'UTC',
    error: 'No se pudo registrar la salida: vuelve a intentarlo.',
  },
};

export const Fichando: Story = {
  args: { entries: ABIERTO, date: DIA, now: AHORA, timeZone: 'UTC', pending: true },
};

export const SuperficieOscura: Story = {
  name: 'En superficie oscura',
  args: { entries: ABIERTO, date: DIA, now: AHORA, timeZone: 'UTC' },
  parameters: { surface: 'dark', chromatic: SOLO_OSCURO },
};

/* ── Lo que está en curso ──────────────────────────────────────────────────
   Las tres piezas: la línea del punto dice qué pasa (`statusLabel`), la cifra
   cuánto lleva y la tabla desde cuándo. La acción que lo cierra va en el sitio
   del botón de fichar (`primaryAction`); las secundarias, en el pie. */

/** Fuera de la jornada: la app pasa como `entries` el tramo de la interrupción, abierto. */
const INTERRUPCION: ClockEntry[] = [{ id: 'i', start: a(9, 26), end: null }];

/** La jornada, parada en la pausa: lo trabajado hasta ahora. */
const ANTES_DE_LA_PAUSA: ClockEntry[] = [{ id: '1', start: a(7, 30), end: a(10, 0) }];

export const InterrupcionDeLaDesconexion: Story = {
  name: 'Interrupción de la desconexión',
  args: {
    entries: INTERRUPCION,
    date: DIA,
    dayState: 'non-working',
    now: AHORA,
    timeZone: 'UTC',
    statusLabel: 'Interrupción de la desconexión',
    primaryAction: { label: 'Terminar la interrupción', onAction: fn() },
    blockActions: true,
  },
};

export const EnPausa: Story = {
  name: 'En pausa',
  args: {
    entries: ANTES_DE_LA_PAUSA,
    date: DIA,
    now: AHORA,
    timeZone: 'UTC',
    statusLabel: 'En pausa',
    statusTone: 'active',
    primaryAction: { label: 'Reanudar la jornada', onAction: fn() },
    blockActions: true,
    footer: (
      <Button variant="text" destructive onClick={fn()}>
        Fichar salida
      </Button>
    ),
  },
};

export const EnEspera: Story = {
  name: 'En espera',
  args: {
    entries: ABIERTO,
    date: DIA,
    now: AHORA,
    timeZone: 'UTC',
    statusLabel: 'En espera',
    blockActions: true,
  },
};

/* ── Texto grande ───────────────────────────────────────────────────────────
   Cuando el widget se queda estrecho para su letra —el usuario la ha subido,
   hay zoom o el hueco es angosto—, los tramos dejan la tabla y se apilan, un
   bloque por tramo. Lo decide el ancho del widget en `em` (`@container`). */

/** Estrecho: 15rem (240px), por debajo de `clock-widget.stack-max-width` (17em). */
const estrecho: Decorator = (Story) => (
  <div style={{ maxInlineSize: '15rem' }}>
    <Story />
  </div>
);

export const TextoGrande: Story = {
  name: 'Texto grande',
  args: { entries: ABIERTO, date: DIA, now: AHORA, timeZone: 'UTC' },
  decorators: [estrecho],
};

/**
 * El texto del elemento ocupa una sola línea. Se mide la caja de **contenido**,
 * sin padding ni borde: una celda de la tabla (`th`) lleva 8px de padding
 * arriba y abajo, y su caja entera (37,5px) no cabe nunca en una línea de 21px
 * aunque el texto no se parta. En las horas apiladas
 * (`.clock-widget__stack-time`), sin padding ni borde, las dos medidas son la
 * misma.
 */
const unaLinea = (el: Element) => {
  const cs = getComputedStyle(el);
  const caja = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'] as const;
  const contenido = el.getBoundingClientRect().height - caja.reduce((suma, p) => suma + parseFloat(cs[p]), 0);
  return contenido <= parseFloat(cs.lineHeight) + 1;
};

export const TestTextoGrande: Story = {
  name: 'Test — en un hueco estrecho los tramos se apilan y nada se parte',
  tags: ['!dev'],
  args: { entries: ABIERTO, now: AHORA, timeZone: 'UTC' },
  decorators: [estrecho],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('.clock-widget__table')).not.toBeVisible();
    const visibles = [...canvasElement.querySelectorAll('.clock-widget__stack-visual')];
    await expect(visibles).toHaveLength(3);
    for (const v of visibles) await expect(v).toBeVisible();
    for (const hora of canvasElement.querySelectorAll('.clock-widget__stack-time')) {
      await expect(unaLinea(hora)).toBe(true);
    }
    const tramos = within(canvas.getByRole('list', { name: 'Fichajes de hoy' })).getAllByRole('listitem');
    await expect(tramos.map((li) => li.querySelector('.visually-hidden')?.textContent)).toEqual([
      'De 08:02 a 09:30, 1 hora 28 minutos',
      'Desde las 09:45, en curso, 15 minutos',
      'Total, 1 hora 43 minutos',
    ]);
  },
};

export const TestTablaConSitio: Story = {
  name: 'Test — con sitio, la tabla de siempre y la lista sin pintar',
  tags: ['!dev'],
  args: { entries: ABIERTO, now: AHORA, timeZone: 'UTC' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.clock-widget__table')).toBeVisible();
    for (const v of canvasElement.querySelectorAll('.clock-widget__stack-visual')) await expect(v).not.toBeVisible();
    // La lista no ocupa sitio: solo lleva las lecturas ocultas.
    await expect(canvasElement.querySelector('.clock-widget__stack')!.getBoundingClientRect().height).toBe(0);
    // Las cabeceras no se cortan: ninguna se parte en dos líneas.
    for (const th of canvasElement.querySelectorAll('.clock-widget__table th')) await expect(unaLinea(th)).toBe(true);
  },
};

export const TestEnCurso: Story = {
  name: 'Test — lo que está en curso manda sobre fichar',
  tags: ['!dev'],
  args: {
    entries: ANTES_DE_LA_PAUSA,
    now: AHORA,
    timeZone: 'UTC',
    statusLabel: 'En pausa',
    statusTone: 'active',
    primaryAction: { label: 'Reanudar la jornada', onAction: fn() },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent('En pausa');
    await expect(canvas.queryByRole('button', { name: 'Fichar entrada' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Reanudar la jornada' }));
    await expect(args.primaryAction?.onAction).toHaveBeenCalled();
  },
};

export const TestEtiquetaOculta: Story = {
  name: 'Test — la etiqueta oculta se sigue leyendo',
  tags: ['!dev'],
  args: { entries: ABIERTO, now: AHORA, timeZone: 'UTC', elapsedLabelHidden: true },
  play: async ({ canvasElement }) => {
    const cifra = canvasElement.querySelector('.clock-widget__elapsed');
    await expect(cifra).toHaveTextContent('Trabajado hoy');
    await expect(canvasElement.querySelector('.clock-widget__elapsed-label')).toBeNull();
  },
};

export const TestFichar: Story = {
  name: 'Test — el botón cambia con el turno',
  tags: ['!dev'],
  args: { entries: [], date: DIA, now: AHORA, timeZone: 'UTC' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const entrar = canvas.getByRole('button', { name: 'Fichar entrada' });
    await userEvent.click(entrar);
    expect(args.onClockIn).toHaveBeenCalled();
    expect(canvas.queryByRole('button', { name: 'Fichar salida' })).not.toBeInTheDocument();
  },
};
