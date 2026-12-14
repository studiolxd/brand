import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within, userEvent, waitFor } from 'storybook/test';
import { SiteHeader } from './SiteHeader';
import { Logo } from '../../atoms/Logo/Logo';
import { Button } from '../../atoms/Button/Button';
import { Container } from '../../atoms/Container/Container';
import { Paragraph } from '../../atoms/Paragraph/Paragraph';
import { SearchForm } from '../../molecules/SearchForm/SearchForm';
import { SiteNav, type SiteNavGroup } from '../../molecules/SiteNav/SiteNav';
import { LanguageSwitcher } from '../../molecules/LanguageSwitcher/LanguageSwitcher';
import { ThemeSwitcher } from '../../molecules/ThemeSwitcher/ThemeSwitcher';

const indice: SiteNavGroup[] = [
  { id: 'soluciones', label: 'Soluciones', href: '#soluciones', items: [
    { id: 'contenidos', label: 'Contenidos elearning', href: '#contenidos', current: true },
    { id: 'plataformas', label: 'Plataformas LMS', href: '#plataformas' },
    { id: 'diseno', label: 'Diseño instruccional', href: '#diseno' },
  ] },
  { id: 'productos', label: 'Productos', items: [
    { id: 'bricks', label: 'Bricks', href: '#bricks' },
    { id: 'tender', label: 'Tender', href: '#tender' },
    { id: 'localizia', label: 'Localizia', href: '#localizia' },
  ] },
  { id: 'estudio', label: 'Estudio', items: [
    { id: 'proyectos', label: 'Proyectos', href: '#proyectos' },
    { id: 'contacto', label: 'Contacto', href: '#contacto' },
  ] },
];

const meta: Meta<typeof SiteHeader> = {
  title: 'Sections/SiteHeader',
  component: SiteHeader,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    width: {
      control: { type: 'select' },
      options: ['md', 'lg', 'xl', '2xl', '3xl', 'full'],
      description: 'Ancho del contenido; el fondo siempre llega de lado a lado.',
    },
  },
};
export default meta;

type Story = StoryObj<typeof SiteHeader>;

/** Logotipo a la izquierda, botón de menú a la derecha. */
export const PorDefecto: Story = {};

/** Con el índice del sitio en el panel: abre el menú para verlo. */
export const ConMenu: Story = {
  args: {
    children: <SiteNav groups={indice} />,
    settings: <ThemeSwitcher value="system" />,
  },
};

/** El panel abierto, con el índice en columnas y los ajustes al final. */
export const MenuAbierto: Story = {
  args: { ...ConMenu.args, open: true },
};

/** Con controles propios del sitio antes del menú. */
export const ConAcciones: Story = {
  args: {
    actions: <Button variant="outline">Entrar</Button>,
  },
};

/** Un producto de la suite pone su marca en vez del logotipo de Studio LXD, y enruta el enlace con su router. */
export const MarcaDelProducto: Story = {
  args: {
    logo: <strong>Bricks</strong>,
    logoLabel: 'Bricks — ir al inicio',
    renderLogoLink: ({ children, ...props }) => <a {...props} data-router="sí">{children}</a>,
    children: <SiteNav groups={indice} />,
  },
};

/** Sin índice ni ajustes no hay panel, y por tanto tampoco botón de menú: una cabecera de página de error. */
export const SinMenu: Story = {
  args: { actions: <Button variant="outline">Entrar</Button> },
};

/** Completa: logo, acciones del producto y menú en la barra; en el panel, el índice y los ajustes (idioma y tema). */
export const Completa: Story = {
  args: {
    actions: <Button variant="outline">Entrar</Button>,
    settings: <ThemeSwitcher value="system" />,
    language: (
      <LanguageSwitcher
        value="es"
        languages={[{ code: 'es', label: 'Español' }, { code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }]}
      />
    ),
    children: <SiteNav groups={indice} />,
  },
};

/**
 * El buscador del sitio dentro del panel, a talla `xl`: en el menú es una
 * pieza destacada, no un campo más. Va con el índice y los ajustes en el
 * mismo Container, y el ritmo que los separa es el del panel.
 */
export const EnElMenuDelSitio: Story = {
  name: 'En el menú del sitio',
  args: {
    open: true,
    children: (
      <>
        <SiteNav groups={indice} />
        <SearchForm size="xl" action="/buscar" />
      </>
    ),
    settings: <ThemeSwitcher value="system" />,
    language: (
      <LanguageSwitcher
        value="es"
        languages={[{ code: 'es', label: 'Español' }, { code: 'en', label: 'English' }, { code: 'fr', label: 'Français' }]}
      />
    ),
  },
};

/** Con página debajo. El enlace de salto al contenido lo pone `AppRoot`, no la cabecera. */
export const ConPagina: Story = {
  render: (args) => (
    <>
      <SiteHeader {...args} />
      <Container as="main" id="main-content" tabIndex={-1} space="xl">
        <Paragraph>
          Contenido principal de la página, bajo la cabecera.
        </Paragraph>
      </Container>
    </>
  ),
};

/** La barra se queda visible al hacer scroll: contenido largo debajo para probarlo. */
export const FijaAlHacerScroll: Story = {
  name: 'Fija al hacer scroll',
  render: (args) => (
    <>
      <SiteHeader {...args} />
      <Container as="main" id="main-content" tabIndex={-1} space="xl">
        {Array.from({ length: 30 }, (_, i) => (
          <Paragraph key={i}>Párrafo {i + 1}: contenido de sobra para hacer scroll.</Paragraph>
        ))}
      </Container>
    </>
  ),
};

/** Test: al hacer scroll la barra sigue en `top: 0` — `position: sticky`. */
export const ContratoFijaAlHacerScroll: Story = {
  name: 'Test — la barra se queda fija al hacer scroll',
  tags: ['!dev'],
  render: FijaAlHacerScroll.render,
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector('.site-header')!;
    await expect(getComputedStyle(header).position).toBe('sticky');

    window.scrollTo(0, 800);
    await waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
    await expect(header.getBoundingClientRect().top).toBe(0);
  },
};

/** Test: el botón de menú abre y cierra el panel, y lo anuncia. */
export const ContratoLogo: Story = {
  name: 'Test — marca y enlace del logotipo por el producto; sin panel no hay botón de menú',
  tags: ['!dev'],
  args: {
    logo: <strong>Bricks</strong>,
    logoLabel: 'Bricks — ir al inicio',
    logoHref: '/es',
    renderLogoLink: ({ children, ...props }) => <a {...props} data-router="sí">{children}</a>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const logo = canvas.getByRole('link', { name: 'Bricks — ir al inicio' });
    await expect(logo).toHaveAttribute('href', '/es');
    await expect(logo).toHaveAttribute('data-router', 'sí');
    await expect(logo).toHaveClass('site-header__logo');
    await expect(logo.textContent).toBe('Bricks');
    await expect(canvas.queryByRole('button', { name: 'Menú de navegación' })).toBeNull();
  },
};

export const ContratoAjustes: Story = {
  name: 'Test — elegir en un menú del panel no cierra el panel',
  tags: ['!dev'],
  args: { settings: <ThemeSwitcher value="system" />, children: <SiteNav groups={indice} /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Menú de navegación' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Tema' }));
    // Con el panel abierto el botón pasa a llamarse «Cerrar menú».
    const opcion = await within(document.body).findByRole('menuitemradio', { name: 'Oscuro' });
    await userEvent.click(opcion);
    // el menú se cierra; el panel sigue abierto
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
    await expect(canvas.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true');
  },
};

export const Comportamiento: Story = {
  name: 'Test — el menú abre y cierra',
  tags: ['!dev'],
  args: { children: <nav aria-label="Principal"><a href="#uno">Uno</a></nav> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const boton = canvas.getByRole('button', { name: 'Menú de navegación' });
    const panel = canvasElement.ownerDocument.getElementById(boton.getAttribute('aria-controls')!)!;

    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('inert');

    await userEvent.click(boton);
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).not.toHaveAttribute('inert');
    await expect(panel).toHaveClass('site-header__panel--open');

    // Escape cierra y devuelve el foco al botón
    await userEvent.keyboard('{Escape}');
    await expect(panel).toHaveAttribute('inert');
    await expect(document.activeElement).toBe(boton);

    // clic fuera cierra
    await userEvent.click(boton);
    await expect(panel).not.toHaveAttribute('inert');
    await userEvent.click(document.body);
    await expect(panel).toHaveAttribute('inert');
  },
};

/**
 * Test: el contenido del panel cae en la misma columna que la barra —mismo
 * Container, mismo ancho y mismo aire lateral—. El panel es `position: fixed`
 * y sale del flujo de la banda, así que el aire hay que devolvérselo.
 */
export const PanelEnLaColumna: Story = {
  name: 'Test — el panel monta su contenido en el mismo Container que la barra',
  tags: ['!dev'],
  args: { open: true, children: <SiteNav groups={indice} />, settings: <ThemeSwitcher value="system" /> },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('.site-header__panel')!;
    const banda = panel.querySelector(':scope > .container')!;
    const interior = banda.querySelector('.site-header__panel-inner')!;
    const barra = canvasElement.querySelector('.site-header__bar')!;

    // El índice y los ajustes viven dentro del Container, no sueltos en el panel
    await expect(interior).toContainElement(canvasElement.querySelector('nav'));
    await expect(interior).toContainElement(panel.querySelector('.site-header__settings'));

    // Misma medida de contenido que la barra: la columna es una
    await expect(getComputedStyle(interior).maxInlineSize).toBe(getComputedStyle(barra).maxInlineSize);

    // Y el mismo aire lateral, que es lo que la regla de anidamiento de
    // Container le quitaba: el contenido del panel llegaba pegado al borde
    const aireBarra = getComputedStyle(canvasElement.querySelector('.site-header > .container')!);
    const airePanel = getComputedStyle(banda);
    await expect(airePanel.paddingInlineStart).toBe(aireBarra.paddingInlineStart);
    await expect(airePanel.paddingInlineEnd).toBe(aireBarra.paddingInlineEnd);
    await expect(parseFloat(airePanel.paddingInlineStart)).toBeGreaterThan(0);
  },
};

/** Test: el fondo sangra aunque el contenido esté acotado. */
export const Sangrado: Story = {
  name: 'Test — fondo a sangre, contenido acotado',
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector('.site-header')!;
    const barra = canvasElement.querySelector('.site-header__bar')!;
    await expect(header.getBoundingClientRect().width).toBe(
      canvasElement.getBoundingClientRect().width,
    );
    await expect(getComputedStyle(barra).maxInlineSize).toBe('1280px');
  },
};


/**
 * Test: la marca por defecto es el logotipo a `2xl`, y la barra mide lo que
 * mide la marca —el alto sale del token del logotipo, no de una cifra propia—
 * más el aire del sistema arriba y abajo. Las dos medidas se comparan contra
 * el sistema, no contra cifras: un logotipo `xl` de referencia y una sonda con
 * el aire de la barra.
 */
export const AltoDeLaMarca: Story = {
  name: 'Test — la marca va a 2xl y la barra crece con ella',
  tags: ['!dev'],
  render: () => (
    <>
      <SiteHeader />
      <div data-testid="referencia"><Logo size="xl" /></div>
      <div data-testid="aire" style={{ blockSize: 'var(--app-header-padding-block)' }} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const logo = canvasElement.querySelector('.site-header .logo')!;
    await expect(logo).toHaveClass('logo--2xl');

    // La marca es la talla xl con el salto de la escala (4/3)
    const referencia = canvasElement.querySelector('[data-testid="referencia"] .logo')!;
    const alturaLogo = logo.getBoundingClientRect().height;
    await expect(alturaLogo).toBeCloseTo((referencia.getBoundingClientRect().height * 4) / 3, 0);

    // Y la barra mide la marca más el aire del sistema arriba y abajo
    const aire = canvasElement.querySelector('[data-testid="aire"]')!.getBoundingClientRect().height;
    const barra = canvasElement.querySelector('.site-header__bar')!;
    await expect(aire).toBeGreaterThan(0);
    await expect(barra.getBoundingClientRect().height).toBeCloseTo(alturaLogo + 2 * aire, 0);
  },
};

/** La columna del contenido: el borde de la caja interior del Container de la barra. */
const columna = (canvasElement: HTMLElement) =>
  canvasElement.querySelector('.site-header__bar')!.getBoundingClientRect();

/**
 * Test: lo que cae en la columna del contenido es la TINTA, no la caja. Se
 * mide sobre el propio dibujo —el `getBBox` del trazado del logotipo y la
 * coordenada final de las rayas del glifo `menu`—, no contra los tokens de
 * proporción, así que si el SVG cambia y nadie vuelve a medir, salta aquí.
 * Vale en cualquier anchura: en el runner (414px) comprueba además que, por
 * debajo de `md`, el botón baja a talla `md` aunque la prop pida `lg`, con
 * el glifo a la medida de la caja.
 */
export const ContratoTintaEnLaColumna: Story = {
  name: 'Test — la tinta de la marca y del botón cae en la columna; en móvil el botón va a md',
  tags: ['!dev'],
  args: { ...ConMenu.args, menuButtonSize: 'lg' },
  render: (args) => (
    <>
      <SiteHeader {...args} />
      <div data-testid="md" style={{ blockSize: 'var(--menu-button-size-md)' }} />
      <div data-testid="lg" style={{ blockSize: 'var(--menu-button-size-lg)' }} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const col = columna(canvasElement);

    // La marca: inicio de la tinta = caja + x del trazado a la escala pintada
    const marca = canvasElement.querySelector<SVGSVGElement>('.site-header__logo svg')!;
    const cajaMarca = marca.getBoundingClientRect();
    const escalaMarca = cajaMarca.height / marca.viewBox.baseVal.height;
    const tintaMarca = cajaMarca.left + marca.getBBox().x * escalaMarca;
    await expect(Math.abs(tintaMarca - col.left)).toBeLessThan(1);

    // El botón: el glifo ocupa la caja entera y el final de las rayas cae en la columna
    const boton = canvasElement.querySelector<HTMLElement>('.site-header__controls > .menu-button')!;
    const glifo = boton.querySelector<SVGSVGElement>('svg')!;
    const cajaBoton = boton.getBoundingClientRect();
    const cajaGlifo = glifo.getBoundingClientRect();
    await expect(cajaGlifo.width).toBeCloseTo(cajaBoton.width, 0);
    const raya = glifo.querySelector('line')!;
    const finRayas = cajaGlifo.left + raya.x2.baseVal.value * (cajaGlifo.width / glifo.viewBox.baseVal.width);
    await expect(Math.abs(finRayas - col.right)).toBeLessThan(1);

    // Bajo md el botón es md aunque la prop pida lg; sobre md, lo que pida
    const movil = window.matchMedia('(max-width: 767.98px)').matches;
    const talla = canvasElement.querySelector(`[data-testid="${movil ? 'md' : 'lg'}"]`)!.getBoundingClientRect().height;
    await expect(cajaBoton.width).toBeCloseTo(talla, 0);
    await expect(cajaBoton.height).toBeCloseTo(talla, 0);
  },
};

/**
 * Test: con un índice más alto que la pantalla, el panel hace scroll y, al
 * final, los ajustes conservan el aire inferior —el overflow de la columna
 * flex se lo comía—. Y el panel no pasa del alto visible de la ventana.
 */
export const ContratoAireInferiorDelPanel: Story = {
  name: 'Test — el panel no pasa de la ventana y su aire inferior sobrevive al scroll',
  tags: ['!dev'],
  args: {
    open: true,
    children: (
      <>
        <SiteNav groups={indice} />
        <div data-testid="relleno" style={{ blockSize: '150vh' }} />
      </>
    ),
    settings: <ThemeSwitcher value="system" />,
  },
  render: (args) => (
    <>
      <SiteHeader {...args} />
      <div data-testid="aire" style={{ blockSize: 'var(--site-header-panel-padding-block-end)' }} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector<HTMLElement>('.site-header__panel')!;
    const ajustes = panel.querySelector('.site-header__settings')!;
    const aire = canvasElement.querySelector('[data-testid="aire"]')!.getBoundingClientRect().height;
    await expect(aire).toBeGreaterThan(0);

    // Hay scroll, y el panel acaba dentro de la ventana
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    await expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);

    // Al fondo del scroll, entre los ajustes y el final queda el aire entero
    panel.scrollTop = panel.scrollHeight;
    await waitFor(() => expect(panel.scrollTop).toBeGreaterThan(0));
    const fondo = panel.getBoundingClientRect().bottom;
    // (1px de margen: el scroll máximo es entero y el panel empieza en subpíxel)
    await expect(fondo - ajustes.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(aire - 1);
  },
};
