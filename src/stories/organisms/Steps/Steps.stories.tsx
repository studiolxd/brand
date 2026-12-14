import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Steps, Step } from './Steps';
import { Code } from '../../atoms/Code/Code';
import { List } from '../../atoms/List/List';
import { Paragraph } from '../../atoms/Paragraph/Paragraph';
import { SiteShell } from '../../sections/SiteShell/SiteShell';

const metodologia = [
  { id: 'escuchar', title: 'Escuchamos', description: 'Entendemos el problema de formación antes de proponer nada: a quién, para qué y con qué medios.', icon: 'headset' as const },
  { id: 'disenar', title: 'Diseñamos', description: 'Convertimos el objetivo en un itinerario con actividades, evaluación y ritmo.', icon: 'sparkles' as const },
  { id: 'producir', title: 'Producimos', description: 'Construimos los contenidos y la plataforma que los sostiene, accesibles desde el primer día.', icon: 'briefcase' as const },
  { id: 'medir', title: 'Medimos', description: 'Publicamos, observamos qué pasa y ajustamos con datos, no con impresiones.', icon: 'dashboard' as const },
];

const meta: Meta<typeof Steps> = {
  title: 'Organisms/Steps',
  component: Steps,
  parameters: { layout: 'padded' },
  args: { items: metodologia },
  argTypes: { className: { table: { disable: true } }, id: { table: { disable: true } } },
};
export default meta;
type Story = StoryObj<typeof Steps>;

/** Uno debajo de otro, con la línea que los une. */
export const PorDefecto: Story = {};

/** En fila: el número encima del texto, la línea entre columnas. */
export const Horizontal: Story = { args: { orientation: 'horizontal' } };

/**
 * La superficie pública: una portada dentro de `SiteShell`, con el texto a
 * 20px y el título a la talla 4 de la escala (24px allí). La marca `md` se
 * queda pequeña frente a ese texto; `size="lg"` la sube a 48px —el alto de
 * los botones y campos `lg` que la rodean— con la cifra a 20px.
 */
export const SuperficiePublica: Story = {
  name: 'En la superficie pública (lg)',
  args: { orientation: 'horizontal', size: 'lg', titleLevel: 3, titleSize: 4 },
  render: (args) => (
    <SiteShell>
      <Steps {...args} />
    </SiteShell>
  ),
};

/** Solo títulos: sin descripción, el proceso se lee de un vistazo. */
export const SoloTitulos: Story = {
  name: 'Solo títulos',
  args: { items: metodologia.map(({ id, title }) => ({ id, title })) },
};

/** Sin iconos: el número basta para ordenar. */
export const SinIconos: Story = {
  args: { items: metodologia.map(({ id, title, description }) => ({ id, title, description })) },
};

/**
 * Los mismos cuatro textos que `Stepper` › «Lado a lado»: la misma marca
 * cuadrada y el mismo conector, pero aquí sin estado —ningún paso es «el
 * actual»— donde `Stepper` acompaña un flujo en marcha.
 */
export const LadoALado: Story = {
  name: 'Lado a lado',
  args: {
    items: [
      { id: 'datos', title: 'Datos' },
      { id: 'verificacion', title: 'Verificación' },
      { id: 'pago', title: 'Pago' },
      { id: 'confirmacion', title: 'Confirmación' },
    ],
    orientation: 'horizontal',
  },
};

/**
 * Forma compuesta: un `Step` por paso, con el cuerpo que haga falta dentro
 * (varios párrafos, una lista, un fragmento de código). Es la forma para MDX,
 * donde un paso no cabe en una cadena. El número lo sigue poniendo la lista.
 */
export const Compuesto: Story = {
  name: 'Compuesto por children',
  args: { items: undefined },
  render: () => (
    <Steps>
      <Step title="Instala el paquete" icon="briefcase">
        <Paragraph>
          El paquete se distribuye por git, así que se pinea a un tag concreto:
        </Paragraph>
        <Paragraph>
          <Code>pnpm add github:studiolxd/brand#v25.14.0</Code>
        </Paragraph>
      </Step>
      <Step title="Importa los estilos">
        <Paragraph>Una sola vez, en el punto de entrada de la aplicación.</Paragraph>
        <List>
          <li><Code>@studiolxd/brand/tokens.css</Code> — solo los tokens.</li>
          <li><Code>@studiolxd/brand/brand.css</Code> — tokens y componentes.</li>
        </List>
      </Step>
      <Step title="Usa los componentes">
        <Paragraph>Cada componente tiene su subruta, para que el bundle no cargue de más.</Paragraph>
      </Step>
    </Steps>
  ),
};

/**
 * Test: la forma compuesta pinta la misma lista ordenada, numera sola y deja
 * pasar el cuerpo rico del consumidor.
 */
export const ContratoCompuesto: Story = {
  name: 'Test — forma compuesta',
  tags: ['!dev'],
  args: { items: undefined },
  render: () => (
    <Steps label="Instalación">
      <Step title="Instala el paquete" data-paso="uno">
        <Paragraph>Primero.</Paragraph>
        <List>
          <li>Un detalle</li>
        </List>
      </Step>
      <Step title="Importa los estilos">
        <Paragraph>Después.</Paragraph>
      </Step>
    </Steps>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lista = canvas.getByRole('list', { name: 'Instalación' });
    await expect(lista.tagName).toBe('OL');

    // Solo los hijos directos: la lista de dentro del primer paso también
    // tiene `li`, y no son pasos.
    const pasos = lista.querySelectorAll(':scope > li');
    await expect(pasos).toHaveLength(2);
    await expect(pasos[0]).toHaveClass('steps__item');
    await expect(pasos[0]).toHaveAttribute('data-paso', 'uno');

    // El número lo pone la lista, no el consumidor, y sigue siendo decorativo.
    const marcadores = lista.querySelectorAll('.step-marker');
    await expect(marcadores[0]).toHaveTextContent('1');
    await expect(marcadores[1]).toHaveTextContent('2');
    await expect(marcadores[0]).toHaveAttribute('aria-hidden', 'true');

    // El cuerpo rico entra tal cual: párrafo y lista dentro del mismo paso.
    const cuerpo = pasos[0].querySelector('.steps__body')!;
    await expect(cuerpo.querySelector('p')).toHaveTextContent('Primero.');
    await expect(cuerpo.querySelector('ul')).not.toBeNull();

    // Y el título sigue siendo un encabezado de verdad.
    await expect(canvas.getByRole('heading', { level: 3, name: 'Instala el paquete' })).toBeInTheDocument();
  },
};

export const Contrato: Story = {
  name: 'Test — lista ordenada con el número decorativo',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lista = canvas.getByRole('list');
    await expect(lista.tagName).toBe('OL');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);

    // El número es decorativo: la posición ya la da el `ol`. Con icono, la
    // marca lo muestra a él en vez de la cifra (`metodologia` trae icono en
    // los cuatro pasos).
    const marcador = canvasElement.querySelector('.step-marker')!;
    await expect(marcador).toHaveAttribute('aria-hidden', 'true');
    await expect(marcador.querySelector('svg')).not.toBeNull();

    // Cada paso es un encabezado de verdad, al nivel que se le pase.
    await expect(canvas.getByRole('heading', { level: 3, name: /Escuchamos/ })).toBeInTheDocument();
  },
};

/**
 * Items con y sin descripción alternados: el alto del cuerpo varía de un
 * paso a otro, que es justo lo que rompía el conector (v37.3.0, B15) al
 * depender de la altura intrínseca del propio marcador para estirarse.
 */
const pasosAlturaVariable = [
  { id: 'uno', title: 'Uno', description: 'Con descripción, para que el cuerpo sea más alto que la marca.' },
  { id: 'dos', title: 'Dos' },
  { id: 'tres', title: 'Tres', description: 'Otra vez con descripción.' },
  { id: 'cuatro', title: 'Cuatro' },
];

type Eje = 'vertical' | 'horizontal';

/**
 * El rectángulo de un tramo del conector. Es un seudoelemento fuera de flujo,
 * así que no tiene `getBoundingClientRect`: se reconstruye con el
 * `top`/`left`/`width`/`height` ya resueltos que da `getComputedStyle` (valores
 * explícitos, nunca `auto`) más la posición de su celda. `::before` es el
 * tramo vertical; `::after`, el horizontal.
 */
function tramo(celda: HTMLElement, eje: Eje) {
  const estilo = getComputedStyle(celda, eje === 'vertical' ? '::before' : '::after');
  const celdaRect = celda.getBoundingClientRect();
  if (estilo.content === 'none' || estilo.content === 'normal') return null;
  const left = celdaRect.left + parseFloat(estilo.left);
  const top = celdaRect.top + parseFloat(estilo.top);
  const width = parseFloat(estilo.width);
  const height = parseFloat(estilo.height);
  // Un tramo de grosor 0 existe pero no se ve: el interruptor de la forma
  // horizontal deja así el que no toca.
  if (!(width > 0) || !(height > 0)) return null;
  return { left, top, right: left + width, bottom: top + height, width, height };
}

/**
 * Comprueba, entre cada par de marcas consecutivas, que se ve el tramo del
 * eje pedido y no el otro, que llega de una marca a la siguiente (margen de
 * 1px) y que cruza por el centro de la marca. Envuelto en `waitFor` porque en
 * Chromatic el primer marco no es de fiar (CLAUDE.md § «play»).
 */
function comprobarConector(canvasElement: HTMLElement, eje: Eje) {
  return waitFor(() => {
    const items = Array.from(canvasElement.querySelectorAll<HTMLElement>('.steps__item'));
    expect(items.length).toBeGreaterThan(1);

    for (let i = 0; i < items.length - 1; i++) {
      const celda = items[i].querySelector<HTMLElement>('.steps__marker')!;
      const marca = items[i].querySelector('.step-marker')!.getBoundingClientRect();
      const siguiente = items[i + 1].querySelector('.step-marker')!.getBoundingClientRect();
      const linea = tramo(celda, eje);
      expect(linea).not.toBeNull();
      expect(tramo(celda, eje === 'vertical' ? 'horizontal' : 'vertical')).toBeNull();

      if (eje === 'vertical') {
        expect(siguiente.top).toBeGreaterThan(marca.bottom);
        expect(linea!.top).toBeLessThanOrEqual(marca.bottom + 1);
        expect(linea!.bottom).toBeGreaterThanOrEqual(siguiente.top - 1);
        const centro = linea!.left + linea!.width / 2;
        expect(Math.abs(centro - (marca.left + marca.width / 2))).toBeLessThanOrEqual(1);
      } else {
        expect(siguiente.left).toBeGreaterThan(marca.right);
        expect(linea!.left).toBeLessThanOrEqual(marca.right + 1);
        expect(linea!.right).toBeGreaterThanOrEqual(siguiente.left - 1);
        const centro = linea!.top + linea!.height / 2;
        expect(Math.abs(centro - (marca.top + marca.height / 2))).toBeLessThanOrEqual(1);
      }
    }
    // El último paso no lleva tramo.
    const ultima = items[items.length - 1].querySelector<HTMLElement>('.steps__marker')!;
    expect(tramo(ultima, 'vertical')).toBeNull();
    expect(tramo(ultima, 'horizontal')).toBeNull();
  });
}

/**
 * Cómo se coloca el texto respecto a la marca: en fila, debajo y a ras de su
 * borde inicial; en vertical (o en fila apilada), a su lado y arrancando a
 * su altura.
 */
function comprobarTexto(canvasElement: HTMLElement, eje: Eje) {
  return waitFor(() => {
    for (const item of canvasElement.querySelectorAll<HTMLElement>('.steps__item')) {
      const marca = item.querySelector('.step-marker')!.getBoundingClientRect();
      const cuerpo = item.querySelector('.steps__body')!.getBoundingClientRect();
      if (eje === 'horizontal') {
        expect(Math.abs(cuerpo.left - marca.left)).toBeLessThanOrEqual(1);
        expect(cuerpo.top).toBeGreaterThanOrEqual(marca.bottom);
      } else {
        expect(cuerpo.left).toBeGreaterThanOrEqual(marca.right);
        expect(Math.abs(cuerpo.top - marca.top)).toBeLessThanOrEqual(1);
      }
    }
  });
}

/** Un ancho fijo para la lista, para que el test no dependa del visor. */
const ANCHO_FILA = '60rem';
const ANCHO_APILADO = '22rem';

export const ContratoConectorVertical: Story = {
  name: 'Test — el conector llega de una marca a la siguiente (vertical)',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable },
  play: async ({ canvasElement }) => {
    await comprobarConector(canvasElement, 'vertical');
    await comprobarTexto(canvasElement, 'vertical');
  },
};

export const ContratoConectorHorizontal: Story = {
  name: 'Test — el conector llega de una marca a la siguiente (horizontal)',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable, orientation: 'horizontal' },
  render: (args) => (
    <div style={{ inlineSize: ANCHO_FILA }}>
      <Steps {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const marcas = Array.from(canvasElement.querySelectorAll('.step-marker')).map((m) => m.getBoundingClientRect());
      // Todos en una fila: la misma altura.
      for (const m of marcas) expect(Math.abs(m.top - marcas[0].top)).toBeLessThanOrEqual(1);
    });
    await comprobarConector(canvasElement, 'horizontal');
    await comprobarTexto(canvasElement, 'horizontal');
  },
};

/**
 * En fila sin sitio para todos los pasos: se apilan TODOS —la fila no se
 * parte en 2 + 2 ni 3 + 1— y cada paso vuelve a la forma vertical, con el
 * conector bajando de una marca a la siguiente. El tramo horizontal, que antes
 * cruzaba hacia una marca que no existía, no se ve.
 */
export const ContratoHorizontalApilado: Story = {
  name: 'Test — en fila sin sitio: se apila y el conector pasa a vertical',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable, orientation: 'horizontal' },
  render: (args) => (
    <div style={{ inlineSize: ANCHO_APILADO }}>
      <Steps {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const marcas = Array.from(canvasElement.querySelectorAll('.step-marker')).map((m) => m.getBoundingClientRect());
      // Todos en una columna: el mismo borde inicial.
      for (const m of marcas) expect(Math.abs(m.left - marcas[0].left)).toBeLessThanOrEqual(1);
    });
    await comprobarConector(canvasElement, 'vertical');
    await comprobarTexto(canvasElement, 'vertical');
  },
};

/** En el umbral justo cabe la fila; un píxel menos, se apila (cuatro pasos: 4 × 12rem + 3 × 1,5rem). */
export const ContratoHorizontalUmbral: Story = {
  name: 'Test — en fila: el umbral es el ancho mínimo de todas las columnas',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable, orientation: 'horizontal' },
  render: (args) => (
    <>
      <div data-ancho="justo" style={{ inlineSize: 'calc(4 * 12rem + 3 * 1.5rem)' }}>
        <Steps {...args} />
      </div>
      <div data-ancho="menos" style={{ inlineSize: 'calc(4 * 12rem + 3 * 1.5rem - 2px)' }}>
        <Steps {...args} />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const fila = (sel: string) => {
        const marcas = Array.from(canvasElement.querySelectorAll(`${sel} .step-marker`)).map((m) => m.getBoundingClientRect());
        return marcas.every((m) => Math.abs(m.top - marcas[0].top) <= 1);
      };
      expect(fila('[data-ancho="justo"]')).toBe(true);
      expect(fila('[data-ancho="menos"]')).toBe(false);
    });
  },
};

/** Sin línea entre pasos, en las dos orientaciones y también apilado. */
export const SinConector: Story = {
  name: 'Sin conector',
  args: { orientation: 'horizontal', connector: false },
};

export const ContratoSinConector: Story = {
  name: 'Test — connector={false} quita la línea en las dos orientaciones',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable, connector: false },
  render: (args) => (
    <>
      <Steps {...args} orientation="vertical" />
      <div style={{ inlineSize: ANCHO_FILA }}>
        <Steps {...args} orientation="horizontal" />
      </div>
      <div style={{ inlineSize: ANCHO_APILADO }}>
        <Steps {...args} orientation="horizontal" />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const listas = canvasElement.querySelectorAll('.steps');
      expect(listas).toHaveLength(3);
      for (const lista of listas) {
        expect(lista).toHaveClass('steps--without-connector');
        for (const celda of lista.querySelectorAll<HTMLElement>('.steps__marker')) {
          expect(tramo(celda, 'vertical')).toBeNull();
          expect(tramo(celda, 'horizontal')).toBeNull();
        }
      }
    });
  },
};

/** Con `icon`, el icono va en la marca y solo en la marca: el título lleva solo su texto. */
export const ContratoIconoSoloEnLaMarca: Story = {
  name: 'Test — el icono va solo en la marca',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('.steps__item');
    await expect(items).toHaveLength(4);
    for (const item of items) {
      await expect(item.querySelector('.step-marker svg')).not.toBeNull();
      await expect(item.querySelector('.steps__title svg')).toBeNull();
      await expect(item.querySelectorAll('svg')).toHaveLength(1);
    }
  },
};

/** Mide la marca `lg` (48 × 48) y su cifra (20px). */
async function comprobarMarcaLg(canvasElement: HTMLElement) {
  await waitFor(() => {
    const marcas = Array.from(canvasElement.querySelectorAll<HTMLElement>('.step-marker'));
    expect(marcas.length).toBe(4);
    for (const marca of marcas) {
      expect(marca.classList.contains('step-marker--lg')).toBe(true);
      const r = marca.getBoundingClientRect();
      expect(Math.round(r.width)).toBe(48);
      expect(Math.round(r.height)).toBe(48);
      expect(getComputedStyle(marca).fontSize).toBe('20px');
    }
  });
}

const pasosSinIcono = metodologia.map(({ id, title, description }) => ({ id, title, description }));

export const ContratoTallaLgHorizontal: Story = {
  name: 'Test — talla lg: marca de 48 × 48, cifra de 20px y conector centrado (horizontal)',
  tags: ['!dev'],
  args: { items: pasosSinIcono, orientation: 'horizontal', size: 'lg', titleSize: 4 },
  render: (args) => (
    <SiteShell>
      <div style={{ inlineSize: ANCHO_FILA }}>
        <Steps {...args} />
      </div>
    </SiteShell>
  ),
  play: async ({ canvasElement }) => {
    await comprobarMarcaLg(canvasElement);
    await comprobarConector(canvasElement, 'horizontal');
    await comprobarTexto(canvasElement, 'horizontal');
  },
};

export const ContratoTallaLgApilado: Story = {
  name: 'Test — talla lg: en fila sin sitio se apila con el conector centrado',
  tags: ['!dev'],
  args: { items: pasosSinIcono, orientation: 'horizontal', size: 'lg', titleSize: 4 },
  render: (args) => (
    <SiteShell>
      <div style={{ inlineSize: ANCHO_APILADO }}>
        <Steps {...args} />
      </div>
    </SiteShell>
  ),
  play: async ({ canvasElement }) => {
    await comprobarMarcaLg(canvasElement);
    await comprobarConector(canvasElement, 'vertical');
    await comprobarTexto(canvasElement, 'vertical');
  },
};

export const ContratoTallaLgVertical: Story = {
  name: 'Test — talla lg: marca de 48 × 48, cifra de 20px y conector centrado (vertical)',
  tags: ['!dev'],
  args: { items: pasosAlturaVariable, size: 'lg', titleSize: 4 },
  render: (args) => (
    <SiteShell>
      <Steps {...args} />
    </SiteShell>
  ),
  play: async ({ canvasElement }) => {
    await comprobarMarcaLg(canvasElement);
    await comprobarConector(canvasElement, 'vertical');
    await comprobarTexto(canvasElement, 'vertical');
  },
};
