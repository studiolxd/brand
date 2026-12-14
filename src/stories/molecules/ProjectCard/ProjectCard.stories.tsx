import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ProjectCard } from './ProjectCard';
import { BrandMessagesProvider } from '../../messages/BrandMessagesProvider';
import { brandMessagesFixtureEn as EN } from '../../../../.storybook/brandMessagesFixtureEn';
import { measureUnderline, waitForPseudoState } from '../../utils/underlineGeometry';

const foto = {
  src: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=960&q=80',
  alt: 'Un aula con un grupo trabajando alrededor de una mesa',
};

const meta: Meta<typeof ProjectCard> = {
  title: 'Molecules/ProjectCard',
  component: ProjectCard,
  parameters: { layout: 'padded' },
  args: {
    title: 'Escuela de Grupo Mayo',
    description: 'Campus propio con certificaciones y ruta de carrera para 900 profesionales.',
    media: foto,
    tags: [{ id: 'lms', label: 'Plataforma', tone: 'accent-1' }, { id: 'contenido', label: 'Contenidos' }],
    href: '#proyecto',
  },
  argTypes: { className: { table: { disable: true } }, id: { table: { disable: true } } },
};
export default meta;
type Story = StoryObj<typeof ProjectCard>;

/** Imagen, etiquetas, título enlazado y descripción. */
export const PorDefecto: Story = {};

/** Sin imagen: la tarjeta sigue siendo la misma pieza, más corta. */
export const SinImagen: Story = { args: { media: undefined } };

/** Sin enlace: el título deja de serlo y la tarjeta es solo contenido. */
export const SinEnlace: Story = { args: { href: undefined } };

/** Con el enlace del router de la aplicación, por `render`. */
export const ComoEnlaceDelRouter: Story = {
  name: 'Como enlace del router',
  args: {
    href: undefined,
    render: <a href="#ruta-del-router" data-router="next" />,
  },
};

const tituloLargo = 'Campus de formación para Grupo Mayo con certificaciones y ruta de carrera';

/**
 * Un título que parte línea. Bajo el puntero, cada línea se queda con su
 * renglón: el título tiene interlineado de título (1,1), y ahí el subrayado se
 * refiere a la línea base y no cuelga bajo los descendentes, donde ya empieza
 * la línea siguiente (Fundamentos › Bordes § «En un título, desde la línea
 * base»).
 */
export const TituloEnVariasLineas: Story = {
  name: 'Título en varias líneas',
  args: { title: tituloLargo, media: undefined },
  render: (args) => (
    <div style={{ maxInlineSize: '20rem' }}>
      <ProjectCard {...args} />
    </div>
  ),
};

/**
 * Test: con el puntero encima (forzado con `pseudo`), la línea de cada renglón
 * está más cerca de su propio texto que de las mayúsculas del renglón de
 * abajo: al menos al doble de distancia.
 */
export const TestSubrayadoEnVariasLineas: Story = {
  ...TituloEnVariasLineas,
  name: 'Test — el subrayado de un título de varias líneas se queda con su renglón',
  tags: ['!dev'],
  // `rootSelector`: el addon busca la story en `#storybook-root`, que el
  // runner de `test:stories` no tiene; desde `body` la encuentra en los dos
  // (ver `waitForPseudoState`).
  parameters: { pseudo: { hover: ['.project-card__link'], rootSelector: 'body' } },
  play: async ({ canvasElement }) => {
    const enlace = within(canvasElement).getByRole('link', { name: tituloLargo });
    // El hover lo pone el addon reescribiendo las hojas: se espera, no se da por hecho.
    await waitForPseudoState(() => getComputedStyle(enlace).textDecorationLine === 'underline');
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

export const Contrato: Story = {
  name: 'Test — un solo enlace, con el nombre del proyecto',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('article.project-card')).toBeInTheDocument();

    // Un único punto de tabulación, y su nombre accesible es el del proyecto.
    const enlaces = canvas.getAllByRole('link');
    await expect(enlaces).toHaveLength(1);
    await expect(enlaces[0]).toHaveAccessibleName('Escuela de Grupo Mayo');
    await expect(enlaces[0].closest('h3')).toHaveClass('project-card__title');

    // Las etiquetas son una lista con nombre.
    const lista = canvas.getByRole('list', { name: 'Categorías' });
    await expect(within(lista).getAllByRole('listitem')).toHaveLength(2);
  },
};

/**
 * El nombre de la lista de etiquetas sale de `projectCard.tags`. El título, la
 * descripción y las etiquetas en sí son contenido.
 */
export const TextosDelProveedor: Story = {
  name: 'Textos desde el proveedor (otro idioma)',
  render: () => (
    <BrandMessagesProvider messages={EN}>
      <ProjectCard
        title="Moodle for the regional government"
        description="Rollout, theming and migration."
        tags={[{ label: 'LMS' }, { label: 'Moodle' }]}
        href="#proyecto"
      />
    </BrandMessagesProvider>
  ),
};

/** Test: la lista de etiquetas toma su nombre del catálogo. */
export const ContratoProveedor: Story = {
  name: 'Test — la tarjeta lee el nombre de sus etiquetas del proveedor',
  tags: ['!dev'],
  render: () => (
    <BrandMessagesProvider messages={EN}>
      <ProjectCard title="Moodle" tags={[{ label: 'LMS' }]} href="#proyecto" />
    </BrandMessagesProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('list', { name: 'Categories' })).toBeInTheDocument();
  },
};
