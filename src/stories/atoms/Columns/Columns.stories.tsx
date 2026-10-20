import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Columns } from './Columns';
import { Heading } from '../Heading/Heading';
import { Paragraph } from '../Paragraph/Paragraph';
import { Card, CardContent, CardFooter, CardTitle } from '../../molecules/Card/Card';
import { Button } from '../Button/Button';

const Celda = ({ children }: { children: React.ReactNode }) => (
  <div style={{ padding: 'var(--spacing-5)', border: '1px solid currentColor' }}>{children}</div>
);

const meta: Meta<typeof Columns> = {
  title: 'Atoms/Columns',
  component: Columns,
  parameters: { layout: 'padded' },
  args: {
    children: (
      <>
        <Celda>Primera celda</Celda>
        <Celda>Segunda celda</Celda>
      </>
    ),
  },
  argTypes: {
    columns: { control: { type: 'radio' }, options: [2, 3, 4] },
    ratio: { control: { type: 'radio' }, options: ['1:1', '1:2', '2:1'] },
    align: { control: { type: 'radio' }, options: ['start', 'center', 'stretch'] },
    gap: { control: { type: 'radio' }, options: ['md', 'lg'] },
    intermediate: { control: { type: 'boolean' } },
    stackOrder: { control: { type: 'radio' }, options: ['normal', 'reverse'] },
    mobileHidden: { control: { type: 'object' } },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
};
export default meta;
type Story = StoryObj<typeof Columns>;

/** Dos celdas al mismo nivel, mitad y mitad. */
export const DosColumnas: Story = {};

/** Título a la izquierda y contenido a la derecha: la jerarquía la pone el `header`, no el molde. */
export const TituloYContenido: Story = {
  args: {
    children: (
      <>
        <header>
          <Heading level={1}>Recupera tu contraseña</Heading>
          <Paragraph>Te enviaremos un enlace al correo con el que te registraste.</Paragraph>
        </header>
        <Celda>Aquí iría el formulario</Celda>
      </>
    ),
  },
};

/** Dos piezas en la misma celda: un Fragment entre otras hijas agrupa (cabecera + enlace de vuelta). */
export const CeldaAgrupada: Story = {
  args: {
    children: (
      <>
        <>
          <Heading level={1}>¿Olvidaste tu contraseña?</Heading>
          <a href="#acceso">Volver al inicio de sesión</a>
        </>
        <Celda>Formulario</Celda>
      </>
    ),
  },
};

export const Reparto12: Story = { name: 'Reparto 1:2', args: { ratio: '1:2' } };

export const TresColumnas: Story = {
  args: { columns: 3, children: <><Celda>Uno</Celda><Celda>Dos</Celda><Celda>Tres</Celda></> },
};

export const CuatroColumnas: Story = {
  args: { columns: 4, gap: 'lg', children: <><Celda>Uno</Celda><Celda>Dos</Celda><Celda>Tres</Celda><Celda>Cuatro</Celda></> },
};

/** En móvil, la última celda arriba. */
export const ApiladoInverso: Story = {
  args: { stackOrder: 'reverse' },
  globals: { viewport: { value: 'mobile1' } },
};

/** Los datos de contacto a la izquierda y el formulario a la derecha (`ratio="1:2"`); en móvil se oculta la celda 0, porque esos datos ya salen en el pie de la página. */
export const CeldaOcultaEnMovil: Story = {
  name: 'Celda oculta en móvil',
  args: {
    ratio: '1:2',
    mobileHidden: [0],
    children: (
      <>
        <Celda>Datos de contacto</Celda>
        <Celda>Aquí iría el formulario</Celda>
      </>
    ),
  },
  globals: { viewport: { value: 'mobile1' } },
};

export const Contrato: Story = {
  name: 'Test — cada hija es una celda, sin semántica del molde, ratio solo con dos',
  tags: ['!dev'],
  args: { ratio: '1:2', children: <><><Celda>A</Celda><Celda>A2</Celda></>{null}<Celda>B</Celda></> },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.columns')!;
    await expect(root.tagName).toBe('DIV');
    await expect(root).toHaveClass('columns--2', 'columns--ratio-1-2');
    const celdas = root.querySelectorAll(':scope > .columns__col');
    await expect(celdas).toHaveLength(2);
    await expect(root.querySelector('aside, main, section')).toBeNull();
    await expect(getComputedStyle(root).display).toBe('grid');
  },
};

/** 1 → 3 directamente: sin el paso de dos columnas en el tramo intermedio (tres packs de crédito, nunca dos y uno suelto). */
export const SinSaltoIntermedio: Story = {
  name: 'Sin salto intermedio',
  args: {
    columns: 3,
    intermediate: false,
    children: <><Celda>Uno</Celda><Celda>Dos</Celda><Celda>Tres</Celda></>,
  },
};

/** Con `align="stretch"`, el hijo directo de cada celda ocupa toda su altura: la `Card` es flex column con el contenido a `flex: 1`, así que el `CardFooter` queda alineado en la fila. */
export const TarjetasDelMismoAlto: Story = {
  name: 'Tarjetas del mismo alto',
  args: {
    columns: 3,
    align: 'stretch',
    children: (
      <>
        <Card tone="outline">
          <CardTitle>Básico</CardTitle>
          <CardContent><Paragraph size="sm">Un plan corto.</Paragraph></CardContent>
          <CardFooter><Button variant="outline">Elegir</Button></CardFooter>
        </Card>
        <Card tone="outline">
          <CardTitle>Pro</CardTitle>
          <CardContent>
            <Paragraph size="sm">
              Un plan con una descripción bastante más larga, que ocupa varias
              líneas de texto y empuja el pie hacia abajo en su propia celda.
            </Paragraph>
          </CardContent>
          <CardFooter><Button variant="outline">Elegir</Button></CardFooter>
        </Card>
        <Card tone="outline">
          <CardTitle>Equipo</CardTitle>
          <CardContent>
            <Paragraph size="sm">
              Descripción de longitud intermedia, ni tan corta como la primera
              ni tan larga como la segunda.
            </Paragraph>
          </CardContent>
          <CardFooter><Button variant="outline">Elegir</Button></CardFooter>
        </Card>
      </>
    ),
  },
};

export const ContratoSinSaltoIntermedio: Story = {
  name: 'Test — sin salto intermedio: sigue en una columna en el tramo md-lg',
  tags: ['!dev'],
  // Ancho de tableta (md-lg): con el salto intermedio de siempre ya serían dos columnas.
  globals: { viewport: { value: 'tablet' } },
  args: {
    columns: 3,
    intermediate: false,
    children: <><Celda>Uno</Celda><Celda>Dos</Celda><Celda>Tres</Celda></>,
  },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.columns')!;
    await expect(root).toHaveClass('columns--3', 'columns--no-intermediate');
    await expect(getComputedStyle(root).gridTemplateColumns.trim().split(/\s+/)).toHaveLength(1);
  },
};

export const ContratoAlturaCeldas: Story = {
  name: 'Test — align="stretch" iguala el alto de las celdas',
  tags: ['!dev'],
  // Ancho de escritorio: las tres celdas caen en la misma fila del grid.
  globals: { viewport: { value: { width: '1280px', height: '800px' } } },
  args: {
    columns: 3,
    align: 'stretch',
    children: (
      <>
        <Celda>Corta</Celda>
        <Celda>
          Una celda con bastante más contenido, para forzar que su alto natural
          sea mayor que el de las otras dos.
        </Celda>
        <Celda>Media</Celda>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const celdas = Array.from(canvasElement.querySelectorAll('.columns__col'));
    await expect(celdas).toHaveLength(3);
    const alturas = celdas.map((c) => c.getBoundingClientRect().height);
    for (const altura of alturas) {
      await expect(altura).toBeCloseTo(alturas[0], 0);
    }
  },
};

/** Los atributos van a la rejilla, no a las celdas. */
export const ContratoPassthrough: Story = {
  name: 'Test — passthrough de role, aria-*, id y data-*',
  tags: ['!dev'],
  render: () => (
    <Columns role="group" aria-label="Comparativa de planes" id="rejilla" data-zona="planes">
      <Celda>Primera celda</Celda>
      <Celda>Segunda celda</Celda>
    </Columns>
  ),
  play: async ({ canvasElement }) => {
    const rejilla = canvasElement.querySelector('.columns')!;
    await expect(rejilla).toHaveAttribute('role', 'group');
    await expect(rejilla).toHaveAttribute('aria-label', 'Comparativa de planes');
    await expect(rejilla).toHaveAttribute('id', 'rejilla');
    await expect(rejilla).toHaveAttribute('data-zona', 'planes');
    // y no se filtran a las celdas
    await expect(canvasElement.querySelector('.columns__col')).not.toHaveAttribute('data-zona');
  },
};

export const ContratoMobileHidden: Story = {
  name: 'Test — mobileHidden marca solo las celdas indicadas y las oculta por debajo de md',
  tags: ['!dev'],
  globals: { viewport: { value: 'mobile1' } },
  args: {
    columns: 3,
    mobileHidden: [0, 2],
    stackOrder: 'reverse',
    children: <><Celda>Uno</Celda><Celda>Dos</Celda><Celda>Tres</Celda></>,
  },
  play: async ({ canvasElement }) => {
    const celdas = Array.from(canvasElement.querySelectorAll('.columns__col'));
    await expect(celdas).toHaveLength(3);
    // El índice es el del JSX, aunque stackOrder="reverse" cambie el orden visual.
    await expect(celdas[0]).toHaveClass('columns__col--mobile-hidden');
    await expect(celdas[1]).not.toHaveClass('columns__col--mobile-hidden');
    await expect(celdas[2]).toHaveClass('columns__col--mobile-hidden');
    await expect(getComputedStyle(celdas[0]).display).toBe('none');
    await expect(getComputedStyle(celdas[1]).display).not.toBe('none');
    await expect(getComputedStyle(celdas[2]).display).toBe('none');
  },
};

export const ContratoMobileHiddenEscritorio: Story = {
  name: 'Test — mobileHidden: desde md se ven todas; sin la prop no hay modificador',
  tags: ['!dev'],
  globals: { viewport: { value: { width: '1280px', height: '800px' } } },
  args: {
    mobileHidden: [0],
    children: <><Celda>Uno</Celda><Celda>Dos</Celda></>,
  },
  play: async ({ canvasElement }) => {
    const celdas = Array.from(canvasElement.querySelectorAll('.columns__col'));
    await expect(celdas[0]).toHaveClass('columns__col--mobile-hidden');
    for (const celda of celdas) {
      await expect(getComputedStyle(celda).display).not.toBe('none');
    }
  },
};

export const ContratoSinMobileHidden: Story = {
  name: 'Test — sin mobileHidden ninguna celda lleva el modificador',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.columns__col--mobile-hidden')).toBeNull();
  },
};
