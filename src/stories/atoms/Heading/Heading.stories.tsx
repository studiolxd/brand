import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { measureUnderline } from '../../utils/underlineGeometry';
import { Heading } from './Heading';

const meta: Meta<typeof Heading> = {
  title: 'Atoms/Heading',
  component: Heading,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    level: {
      control: { type: 'select' },
      options: [1, 2, 3, 4, 5, 6],
      description: 'Nivel semántico del encabezado (h1–h6).',
    },
    size: {
      control: { type: 'select' },
      options: [undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      description: 'Tamaño tipográfico. Sin valor usa el tamaño del nivel.',
    },
    children: {
      control: { type: 'text' },
      description: 'Contenido del encabezado.',
    },
    className: { table: { disable: true } },
  },
  args: {
    children: 'Ejemplo de encabezado',
    level: 2,
  },
};

export default meta;
type Story = StoryObj<typeof Heading>;

export const H1: Story = { args: { level: 1 } };
export const H2: Story = { args: { level: 2 } };
export const H3: Story = { args: { level: 3 } };
export const H4: Story = { args: { level: 4 } };
export const H5: Story = { args: { level: 5 } };
export const H6: Story = { args: { level: 6 } };

export const TodosLosNiveles: Story = {
  render: () => (
    <>
      {([1, 2, 3, 4, 5, 6] as const).map((lvl) => (
        <Heading key={lvl} level={lvl}>Heading {lvl}</Heading>
      ))}
    </>
  ),
};

export const Tamanos: Story = {
  render: () => (
    <>
      {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map((s) => (
        <Heading key={s} level={2} size={s}>size-{s}</Heading>
      ))}
    </>
  ),
};

export const Contrato: Story = {
  name: 'Test — nivel semántico y tamaño desacoplado',
  tags: ['!dev'],
  render: () => (
    <>
      <Heading level={2}>Nivel dos</Heading>
      <Heading level={2} size={9}>Nivel dos, tamaño de display</Heading>
    </>
  ),
  play: async ({ canvasElement }) => {
    const [normal, grande] = canvasElement.querySelectorAll('h2');
    const peso = getComputedStyle(normal).fontWeight;
    await expect(peso).toBe(getComputedStyle(normal).getPropertyValue('--font-weight-emphasis').trim());
    await expect(parseFloat(getComputedStyle(grande).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(normal).fontSize));
    await expect(getComputedStyle(grande).fontWeight).toBe(peso);
  },
};

/**
 * Un enlace dentro de un título grande —el caso del contenido de un CMS— que
 * parte línea. El título tiene interlineado de título (1,1): ahí el subrayado
 * se refiere a la línea base y no cuelga bajo los descendentes, donde ya
 * empieza la línea siguiente (Fundamentos › Bordes § «En un título, desde la
 * línea base»).
 */
export const ConEnlaceEnVariasLineas: Story = {
  name: 'Con un enlace en varias líneas',
  args: { level: 2, size: 9 },
  render: (args) => (
    <div style={{ maxInlineSize: '28rem' }}>
      <Heading {...args}>
        <a href="#caso">Un campus propio para novecientos profesionales</a>
      </Heading>
    </div>
  ),
};

/**
 * Test: la línea de cada renglón del enlace está más cerca de su propio texto
 * que de las mayúsculas del renglón de abajo: al menos al doble de distancia.
 * El enlace va subrayado en reposo, en las dos superficies.
 */
export const TestEnlaceEnVariasLineas: Story = {
  ...ConEnlaceEnVariasLineas,
  name: 'Test — el subrayado de un enlace de varias líneas en un título se queda con su renglón',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const enlace = within(canvasElement).getByRole('link');
    await expect(getComputedStyle(enlace).textDecorationLine).toBe('underline');
    const medida = await measureUnderline(enlace);
    await expect(medida.lines).toBeGreaterThanOrEqual(2);
    for (const { own, toNextCaps } of medida.gaps) {
      await expect(own).toBeGreaterThan(0);
      await expect(toNextCaps).toBeGreaterThanOrEqual(2 * own);
    }
    // Referida a la línea base, no colgada bajo los descendentes.
    await expect(medida.position).toBe('auto');
  },
};
