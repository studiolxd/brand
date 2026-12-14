import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRender } from '@base-ui/react/use-render';
import { expect, fireEvent, userEvent, within, fn } from 'storybook/test';
import { Button } from './Button';
import { Icon } from '../Icon/Icon';

/**
 * Inyecta props sobre su hijo con `useRender` de Base UI, igual que hace el
 * `FormControl` del DS.
 */
function RenderInjector({
  children,
  ...props
}: { children: React.ReactElement<Record<string, unknown>> } & Record<string, unknown>) {
  return useRender({ render: children, props });
}
const heroDark  = 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1280&q=80';
const heroLight = 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?auto=format&fit=crop&w=1280&q=80';

const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'outline', 'ghost', 'text'],
      description: 'Variante visual del botón.',
    },
    destructive: {
      control: { type: 'boolean' },
      description: 'Aplica color rojo de intención destructiva. Composable con outline y text.',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Tamaño del botón.',
    },
    block: {
      control: { type: 'select' },
      options: [false, true, 'mobile'],
      description:
        'Ocupa todo el ancho del contenedor. «mobile», solo por debajo de md.',
    },
    iconOnly: {
      control: { type: 'boolean' },
      description: 'Renderiza un botón cuadrado de solo icono. Componible con variant y size. Requiere aria-label (o texto visually-hidden) para accesibilidad.',
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Deshabilita el botón.',
    },
    loading: {
      control: { type: 'boolean' },
      description: 'La acción está en marcha: girador delante del texto, aria-busy y aria-disabled.',
    },
    children: {
      control: { type: 'text' },
      description: 'Texto del botón.',
    },
    type: {
      control: { type: 'select' },
      options: ['button', 'submit', 'reset'],
      description: 'Tipo HTML del botón.',
    },
  },
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'md',
    disabled: false,
    block: false,
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary' },
};


export const AllDestructiveIntent: Story = {
  name: 'Destructive intent — outline + text, dark surface',
  render: () => (
    <div className="surface-dark" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', padding: '2rem', backgroundColor: 'var(--color-bg-dark)' }}>
      <Button variant="outline" destructive>Outline</Button>
      <Button variant="text" destructive>Text</Button>
    </div>
  ),
};

export const GhostOnLight: Story = {
  name: 'Ghost — light surface',
  args: { variant: 'ghost' },
};

export const GhostOnDark: Story = {
  name: 'Ghost — dark surface',
  args: { variant: 'ghost' },
  decorators: [
    (Story) => (
      <div className="surface-dark" style={{ padding: '2rem', backgroundColor: 'var(--color-bg-dark)' }}>
        <Story />
      </div>
    ),
  ],
};

export const TextOnLight: Story = {
  name: 'Text — light surface',
  args: { variant: 'text' },
};

/**
 * Con icono. El subrayado es el de `Link` —`text-decoration` con grosor y
 * distancia de token (D64)—: subraya el texto y no el icono.
 */
/** `tone="ink"`: tinta de la superficie, como `Link tone="ink"`. */
export const TextInk: Story = {
  name: 'Text — tone ink',
  args: { variant: 'text', tone: 'ink', children: 'Comparar planes' },
};

export const TextConIcono: Story = {
  name: 'Text — con icono',
  args: { variant: 'text' },
  render: (args) => (
    <Button {...args}>
      <Icon name="arrow-left" size="sm" />
      Volver al paso anterior
    </Button>
  ),
};

export const TextDestructive: Story = {
  name: 'Text — destructive intent',
  args: { variant: 'text', destructive: true, children: 'Eliminar' },
};

export const TextDestructiveOnDark: Story = {
  name: 'Text — destructive intent, dark surface',
  args: { variant: 'text', destructive: true, children: 'Eliminar' },
  decorators: [
    (Story) => (
      <div className="surface-dark" style={{ padding: '2rem', backgroundColor: 'var(--color-bg-dark)' }}>
        <Story />
      </div>
    ),
  ],
};

export const ContratoSubrayadoText: Story = {
  name: 'Test — el subrayado de text es text-decoration con grosor y distancia de token',
  tags: ['!dev'],
  args: { variant: 'text' },
  render: TextConIcono.render,
  play: async ({ canvasElement }) => {
    const boton = within(canvasElement).getByRole('button');
    const estilo = getComputedStyle(boton);
    // D64: `text-decoration` de 1px bajo los descendentes, bajado hasta el
    // borde del hueco que reserva el padding (separación − grosor = 3px). El
    // icono no se subraya.
    await expect(estilo.textDecorationLine).toBe('underline');
    await expect(estilo.textDecorationThickness).toBe('1px');
    await expect(estilo.textUnderlinePosition).toBe('under');
    await expect(estilo.textUnderlineOffset).toBe('3px');
    await expect(estilo.boxShadow).toBe('none');
    await expect(parseFloat(estilo.paddingBottom)).toBe(4);
    await expect(boton).toHaveClass('button--text');
  },
};

export const ContratoAltoText: Story = {
  name: 'Test — text mide lo mismo como botón y como enlace',
  tags: ['!dev'],
  render: () => (
    <div>
      <Button variant="text">Como botón</Button>{' '}
      <Button variant="text" href="#destino">Como enlace</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const boton = canvas.getByRole('button', { name: 'Como botón' });
    const enlace = canvas.getByRole('link', { name: 'Como enlace' });
    // El `<button>` trae del agente de usuario 1px de padding arriba; el
    // token `button.text-padding-block-start` lo anula. Lo que ocupa en la
    // maqueta (la caja de margen) es el alto de línea de una sola línea (16)
    // más la separación de la línea (`underline-offset`, 4): el interlineado
    // holgado que deja partir línea sin pisar el subrayado lo devuelve un
    // margen negativo (`multiline-line-height`).
    const huella = (el: HTMLElement) => {
      const estilo = getComputedStyle(el);
      return el.getBoundingClientRect().height + parseFloat(estilo.marginTop) + parseFloat(estilo.marginBottom);
    };
    await expect(parseFloat(getComputedStyle(boton).paddingTop)).toBe(0);
    await expect(huella(boton)).toBe(20);
    await expect(huella(enlace)).toBe(20);
    await expect(boton.getBoundingClientRect().height).toBe(enlace.getBoundingClientRect().height);
  },
};

export const TextOnDark: Story = {
  name: 'Text — dark surface',
  args: { variant: 'text' },
  decorators: [
    (Story) => (
      <div className="surface-dark" style={{ padding: '2rem', backgroundColor: 'var(--color-bg-dark)' }}>
        <Story />
      </div>
    ),
  ],
};

export const OutlineOnDark: Story = {
  name: 'Outline — dark photo',
  args: { variant: 'outline' },
  decorators: [
    (Story) => (
      <div style={{
        backgroundImage: `url(${heroDark})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '2rem',
      }}>
        <Story />
      </div>
    ),
  ],
};

export const OutlineOnLight: Story = {
  name: 'Outline — light photo',
  args: { variant: 'outline' },
  decorators: [
    (Story) => (
      <div
       
        style={{
          backgroundImage: `url(${heroLight})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '2rem',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const Block: Story = {
  args: { variant: 'primary', block: true },
};

/**
 * `block="mobile"`: ancho completo por debajo de `md` y ancho natural a partir
 * de ahí. Es lo que quiere un botón suelto dentro de una página — en una
 * pantalla estrecha, media línea de botón y media vacía se lee como un error.
 * Estrecha el navegador para verlo.
 */
export const BlockMovil: Story = {
  name: 'Block solo en móvil',
  args: { variant: 'primary', block: 'mobile' },
};

/** Test: `block="mobile"` no estira en escritorio; `block` sí, en cualquier ancho. */
export const ContratoBlockMovil: Story = {
  name: 'Test — block="mobile" solo estira por debajo de md',
  tags: ['!dev'],
  render: () => (
    // Mismo texto en los tres: lo que se compara es el ancho que impone cada
    // modificador, no lo que mide su etiqueta.
    <div style={{ inlineSize: '900px' }}>
      <Button block="mobile" data-caso="movil">Acción</Button>
      <Button block data-caso="siempre">Acción</Button>
      <Button data-caso="natural">Acción</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const ancho = (caso: string) =>
      canvasElement
        .querySelector<HTMLElement>(`[data-caso="${caso}"]`)!
        .getBoundingClientRect().width;

    // `block` estira en cualquier anchura.
    await expect(ancho('siempre')).toBeGreaterThan(ancho('natural'));

    // `block="mobile"` depende de la anchura del runner, que no fijamos aquí.
    const movil = window.matchMedia('(max-width: 767.98px)').matches;
    if (movil) {
      await expect(ancho('movil')).toBe(ancho('siempre'));
    } else {
      await expect(ancho('movil')).toBe(ancho('natural'));
    }
  },
};

export const Small: Story = {
  args: { size: 'sm' },
};

export const Large: Story = {
  args: { size: 'lg' },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button variant="primary" size="sm">Small</Button>
      <Button variant="primary" size="md">Medium</Button>
      <Button variant="primary" size="lg">Large</Button>
    </div>
  ),
};

/**
 * El icono acompaña al texto del botón: mide `1em`, o sea el `font-size` de
 * la talla (14, 16 y 20px en `sm`, `md` y `lg`), así que el glifo crece con
 * el control sin pasarle `size` al `Icon`.
 */
export const ElIconoSigueAlTexto: Story = {
  name: 'El icono sigue al texto',
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button variant="outline" size="sm"><Icon name="download" /> Exportar</Button>
      <Button variant="outline" size="md"><Icon name="download" /> Exportar</Button>
      <Button variant="outline" size="lg"><Icon name="download" /> Exportar</Button>
    </div>
  ),
};

export const ContratoIconoTexto: Story = {
  name: 'Test — el glifo mide el texto del botón, salvo en iconOnly',
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button variant="outline" size="sm" data-testid="sm"><Icon name="download" /> Exportar</Button>
      <Button variant="outline" size="lg" data-testid="lg"><Icon name="download" /> Exportar</Button>
      <Button variant="outline" size="lg" iconOnly aria-label="Exportar" data-testid="solo-icono">
        <Icon name="download" />
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const medir = (testId: string) => {
      const boton = canvasElement.querySelector(`[data-testid="${testId}"]`) as HTMLElement;
      const glifo = boton.querySelector('.icon') as SVGElement;
      return {
        glifo: Math.round(glifo.getBoundingClientRect().width),
        texto: Math.round(parseFloat(getComputedStyle(boton).fontSize)),
      };
    };
    const sm = medir('sm');
    const lg = medir('lg');
    await expect(sm.glifo).toBe(sm.texto);
    await expect(lg.glifo).toBe(lg.texto);
    await expect(lg.glifo).toBeGreaterThan(sm.glifo);
    // `iconOnly` queda fuera: ahí el glifo no acompaña a un texto, es el
    // contenido del botón, y conserva la talla que le da el `Icon` (`md`).
    const soloIcono = medir('solo-icono');
    await expect(soloIcono.glifo).toBe(24);
  },
};

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true },
};

/**
 * `loading`: el girador entra delante del texto, que se queda. El botón queda
 * inactivo (aspecto de deshabilitado) y lo dice: `aria-busy` y `aria-disabled`.
 */
export const Loading: Story = {
  name: 'Cargando',
  args: { loading: true, children: 'Guardando…' },
};

/** Las cuatro variantes cargando. */
export const LoadingVariantes: Story = {
  name: 'Cargando — variantes',
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button {...args} variant="primary">Guardando…</Button>
      <Button {...args} variant="outline">Guardando…</Button>
      <Button {...args} variant="ghost">Guardando…</Button>
      <Button {...args} variant="text">Guardando…</Button>
    </div>
  ),
  args: { loading: true },
};

/** Las tres tallas: el girador mide `1em`, como el icono que acompaña al texto. */
export const LoadingTallas: Story = {
  name: 'Cargando — tallas',
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button {...args} size="sm">Enviando…</Button>
      <Button {...args} size="md">Enviando…</Button>
      <Button {...args} size="lg">Enviando…</Button>
    </div>
  ),
  args: { loading: true },
};

/** Con `iconOnly`, el girador sustituye al icono y el botón no cambia de ancho. */
export const LoadingSoloIcono: Story = {
  name: 'Cargando — solo icono',
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button iconOnly variant="outline" aria-label="Descargar"><Icon name="download" /></Button>
      <Button iconOnly variant="outline" aria-label="Descargar" loading><Icon name="download" /></Button>
    </div>
  ),
};

export const ContratoLoading: Story = {
  name: 'Test — cargando: inactivo, ocupado, con foco y sin perder el texto',
  tags: ['!dev'],
  args: { loading: true, children: 'Guardando…', onClick: fn() },
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button {...args} />
      <Button iconOnly variant="outline" aria-label="Descargar" data-testid="reposo"><Icon name="download" /></Button>
      <Button iconOnly variant="outline" aria-label="Descargar" data-testid="cargando" loading><Icon name="download" /></Button>
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const boton = canvas.getByRole('button', { name: 'Guardando…' });
    await expect(boton).toHaveAttribute('aria-busy', 'true');
    await expect(boton).toHaveAttribute('aria-disabled', 'true');
    await expect(boton).not.toBeDisabled();
    boton.focus();
    await expect(boton).toHaveFocus();
    fireEvent.click(boton);
    await expect(args.onClick).not.toHaveBeenCalled();

    // El girador va delante del texto y mide lo que el icono que acompaña al texto (1em).
    const girador = boton.querySelector('.button__spinner .spinner__square')!.getBoundingClientRect();
    await expect(Math.round(girador.height)).toBe(Math.round(parseFloat(getComputedStyle(boton).fontSize)));

    // Solo icono: mismo ancho cargando que en reposo.
    const reposo = canvas.getByTestId('reposo').getBoundingClientRect().width;
    const cargando = canvas.getByTestId('cargando').getBoundingClientRect().width;
    await expect(cargando).toBe(reposo);
  },
};

/** Renderiza como <a> cuando se pasa href */
export const AsLink: Story = {
  name: 'As link (href)',
  args: { href: '#', children: 'Ver proyecto' },
};

export const AsLinkDisabled: Story = {
  name: 'Disabled link',
  args: { href: '#', disabled: true, children: 'No disponible' },
};

/** Navega con Tab hasta el botón para verificar el focus ring */
export const FocusVisible: Story = {
  name: 'Focus visible',
  parameters: { pseudo: { focusVisible: true } },
};

/**
 * Con `render`, Button pone sus clases y handlers sobre el elemento indicado.
 * En producción sería `<Link>` de Next.js; aquí usamos `<a>` como stand-in.
 */
export const ConRender: Story = {
  name: 'render (enlace del router)',
  render: (args) => (
    <Button {...args} render={<a href="#" />}>
      Ir a proyectos
    </Button>
  ),
  args: { variant: 'primary' },
};

/**
 * Botón cuadrado de solo icono. Componible con cualquier `variant` y `size`.
 * A11y: siempre necesita `aria-label` (o texto con `VisuallyHidden`), porque no
 * hay texto visible que nombre la acción.
 */
export const IconOnly: Story = {
  name: 'Icon only (md)',
  render: (args) => (
    <Button {...args} iconOnly aria-label="Cerrar">
      <Icon name="close" />
    </Button>
  ),
  args: { variant: 'primary' },
};

export const IconOnlySmall: Story = {
  name: 'Icon only — small',
  render: (args) => (
    <Button {...args} iconOnly size="sm" aria-label="Cerrar">
      <Icon name="close" size="sm" />
    </Button>
  ),
  args: { variant: 'primary' },
};

export const IconOnlyGhost: Story = {
  name: 'Icon only — ghost',
  render: (args) => (
    <Button {...args} iconOnly variant="ghost" aria-label="Buscar">
      <Icon name="search" />
    </Button>
  ),
};

/**
 * Test: `className` del consumidor se añade DESPUÉS de las clases propias, y los
 * atributos `data-*` / `aria-*` no declarados llegan al DOM vía `{...rest}`.
 */
export const PropPassthrough: Story = {
  name: 'Test — className + data-* passthrough',
  tags: ['!dev'],
  render: () => (
    <Button
      className="mi-clase"
      data-slot="button"
      data-variant="secondary"
      aria-label="Guardar"
    >
      Guardar
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Guardar' });
    await expect(btn).toHaveClass('button', 'button--primary', 'mi-clase');
    // el className del consumidor va al final (añade, no sustituye)
    await expect(btn.className.trim().endsWith('mi-clase')).toBe(true);
    await expect(btn).toHaveAttribute('data-slot', 'button');
    await expect(btn).toHaveAttribute('data-variant', 'secondary');
  },
};

/** Test: atributos de formulario (`type`, `form`, `name`, `value`) aterrizan en el DOM. */
export const FormAttributes: Story = {
  name: 'Test — atributos de formulario',
  tags: ['!dev'],
  render: () => (
    <Button type="submit" form="f1" name="intent" value="save">
      Enviar
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Enviar' });
    await expect(btn).toHaveAttribute('type', 'submit');
    await expect(btn).toHaveAttribute('form', 'f1');
    await expect(btn).toHaveAttribute('name', 'intent');
    await expect(btn).toHaveAttribute('value', 'save');
  },
};

/**
 * Test: composición Base UI `<Dialog.Close render={<Button/>} />`. El wrapper
 * inyecta `onClick` y `data-*` sobre el Button; con el spread de `{...rest}`
 * esas props llegan al elemento y el click se dispara.
 */
export const RenderComposition: Story = {
  name: 'Test — composición render (Dialog.Close)',
  tags: ['!dev'],
  render: (args) => (
    <RenderInjector
      onClick={args.onClick as React.MouseEventHandler<HTMLElement>}
      data-open=""
    >
      <Button>Cerrar</Button>
    </RenderInjector>
  ),
  args: { onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Cerrar' });
    // props inyectadas desde fuera (como hace Dialog.Close con render) llegan al DOM
    await expect(btn).toHaveAttribute('data-open');
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const ContratoFoco: Story = {
  name: 'Test — anillo de foco por fuera, en la tinta de la superficie',
  tags: ['!dev'],
  render: () => <Button variant="primary">Crear cuenta</Button>,
  play: async ({ canvasElement }) => {
    const boton = within(canvasElement).getByRole('button', { name: 'Crear cuenta' });
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    const cs = getComputedStyle(boton);
    await expect(parseFloat(cs.outlineOffset)).toBeGreaterThanOrEqual(4);
    await expect(cs.outlineColor).not.toBe(cs.backgroundColor);
  },
};


/** Test: un enlace deshabilitado no navega ni dispara `onClick`. */
export const ContratoEnlaceDeshabilitado: Story = {
  name: 'Test — enlace deshabilitado sin navegación ni onClick',
  tags: ['!dev'],
  args: { href: '#destino', disabled: true, children: 'No disponible', onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const enlace = within(canvasElement).getByText('No disponible');
    // `disabled` no existe en <a>: el estado se comunica con aria-disabled y
    // el destino se retira, así que el navegador no tiene a dónde ir
    await expect(enlace).toHaveAttribute('aria-disabled', 'true');
    await expect(enlace).not.toHaveAttribute('href');
    // El puntero ni siquiera llega (`pointer-events: none`), pero el clic
    // programático —el que llegaría por teclado o desde código— tampoco pasa
    fireEvent.click(enlace);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const etiquetaLarga = 'Conoce nuestra forma de trabajar';

/**
 * Una etiqueta que no cabe parte línea, centrada y equilibrada, y el botón
 * crece en alto: nunca es más ancho que su contenedor. Si cabe, va en una
 * línea a la altura de su talla, como siempre.
 */
export const EtiquetaLarga: Story = {
  name: 'Etiqueta larga en un contenedor estrecho',
  render: () => (
    <div style={{ inlineSize: '220px', display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <Button size="lg">{etiquetaLarga}</Button>
      <Button variant="outline" href="#">{etiquetaLarga}</Button>
      <Button variant="text">{etiquetaLarga}</Button>
    </div>
  ),
};

/**
 * Test: en todas las variantes y tallas, como botón y como enlace, un texto
 * largo en un contenedor estrecho no lo desborda —parte línea y el botón
 * crece—; y el mismo texto con sitio sigue en una línea a la altura de su
 * talla. El caso real: un `Button primary` que medía 433px en un teléfono de
 * 390 y ensanchaba la página.
 */
export const ContratoNoDesborda: Story = {
  name: 'Test — una etiqueta larga parte línea y no desborda; si cabe, nada cambia',
  tags: ['!dev'],
  render: () => {
    const variantes = ['primary', 'outline', 'ghost', 'text'] as const;
    const tallas = ['sm', 'md', 'lg'] as const;
    const casos = variantes.flatMap((variant) =>
      tallas.flatMap((size) => [
        { variant, size, href: undefined },
        { variant, size, href: '#' },
      ]),
    );
    return (
      <>
        {(['estrecho', 'ancho'] as const).map((sitio) => (
          <div key={sitio} data-sitio={sitio} style={{ inlineSize: sitio === 'estrecho' ? '160px' : '900px' }}>
            {casos.map(({ variant, size, href }) => (
              <div key={`${variant}-${size}-${href}`}>
                <Button variant={variant} size={size} href={href} data-caso={`${variant}-${size}-${href ? 'a' : 'button'}`}>
                  {etiquetaLarga}
                </Button>
              </div>
            ))}
          </div>
        ))}
        <div data-testid="sm" style={{ blockSize: 'var(--button-sm-height)' }} />
        <div data-testid="md" style={{ blockSize: 'var(--button-height)' }} />
        <div data-testid="lg" style={{ blockSize: 'var(--button-lg-height)' }} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const alto = (talla: string) =>
      canvasElement.querySelector(`[data-testid="${talla}"]`)!.getBoundingClientRect().height;
    for (const estrecho of canvasElement.querySelectorAll<HTMLElement>('[data-sitio="estrecho"] .button')) {
      const caja = estrecho.getBoundingClientRect();
      const contenedor = estrecho.parentElement!.getBoundingClientRect();
      const caso = estrecho.dataset.caso!;
      // No desborda: ni la caja ni su contenido
      await expect(caja.width, caso).toBeLessThanOrEqual(contenedor.width + 0.5);
      await expect(estrecho.scrollWidth, caso).toBeLessThanOrEqual(estrecho.clientWidth + 1);
      await expect(getComputedStyle(estrecho).textAlign, caso).toBe('center');

      // El mismo botón con sitio: una línea, y los de caja a la altura de su talla
      const ancho = canvasElement.querySelector<HTMLElement>(`[data-sitio="ancho"] [data-caso="${caso}"]`)!;
      const cajaAncha = ancho.getBoundingClientRect();
      await expect(caja.height, caso).toBeGreaterThan(cajaAncha.height);
      if (!caso.startsWith('text')) {
        await expect(cajaAncha.height, caso).toBeCloseTo(alto(caso.split('-')[1]), 0);
      }
    }
  },
};
