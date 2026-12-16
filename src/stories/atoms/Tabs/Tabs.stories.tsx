import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Paragraph } from '../Paragraph/Paragraph';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Atoms/Tabs',
  component: Tabs,
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

export const PorDefecto: Story = {
  name: 'Por defecto',
  render: () => (
    <Tabs defaultValue="general">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="seguridad">Seguridad</TabsTrigger>
        <TabsTrigger value="notificaciones">Notificaciones</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
        <Paragraph>Configuración general de la cuenta: nombre, correo, zona horaria y preferencias de idioma.</Paragraph>
      </TabsContent>
      <TabsContent value="seguridad">
        <Paragraph>Gestión de contraseña, autenticación en dos pasos y sesiones activas.</Paragraph>
      </TabsContent>
      <TabsContent value="notificaciones">
        <Paragraph>Elige qué notificaciones quieres recibir y por qué canales.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

export const Pill: Story = {
  name: 'Variante pill',
  render: () => (
    <Tabs defaultValue="mes">
      <TabsList variant="pill">
        <TabsTrigger value="semana">Semana</TabsTrigger>
        <TabsTrigger value="mes">Mes</TabsTrigger>
        <TabsTrigger value="año">Año</TabsTrigger>
      </TabsList>
      <TabsContent value="semana">
        <Paragraph>Datos de la última semana.</Paragraph>
      </TabsContent>
      <TabsContent value="mes">
        <Paragraph>Datos del último mes.</Paragraph>
      </TabsContent>
      <TabsContent value="año">
        <Paragraph>Datos del último año.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  name: 'Orientación vertical',
  render: () => (
    <Tabs defaultValue="perfil" orientation="vertical">
      <TabsList>
        <TabsTrigger value="perfil">Perfil</TabsTrigger>
        <TabsTrigger value="equipo">Equipo</TabsTrigger>
        <TabsTrigger value="facturacion">Facturación</TabsTrigger>
        <TabsTrigger value="api">API</TabsTrigger>
      </TabsList>
      <TabsContent value="perfil">
        <Paragraph>Información personal: foto de perfil, nombre y descripción.</Paragraph>
      </TabsContent>
      <TabsContent value="equipo">
        <Paragraph>Gestión de miembros del equipo y sus permisos.</Paragraph>
      </TabsContent>
      <TabsContent value="facturacion">
        <Paragraph>Plan actual, historial de facturas y método de pago.</Paragraph>
      </TabsContent>
      <TabsContent value="api">
        <Paragraph>Claves de API y webhooks para integraciones externas.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

/** Talla `lg`, para la superficie pública: trigger a 20px, el cuerpo de una portada. */
export const TallaLg: Story = {
  name: 'Talla lg',
  render: () => (
    <Tabs defaultValue="cursos">
      <TabsList size="lg" aria-label="Catálogo">
        <TabsTrigger value="cursos">Cursos</TabsTrigger>
        <TabsTrigger value="rutas">Rutas</TabsTrigger>
        <TabsTrigger value="talleres">Talleres</TabsTrigger>
      </TabsList>
      <TabsContent value="cursos">
        <Paragraph>Formación a tu ritmo, con certificado al terminar.</Paragraph>
      </TabsContent>
      <TabsContent value="rutas">
        <Paragraph>Itinerarios de varios cursos encadenados.</Paragraph>
      </TabsContent>
      <TabsContent value="talleres">
        <Paragraph>Sesiones en directo, en grupos reducidos.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

export const TallaLgPill: Story = {
  name: 'Talla lg, variante pill',
  render: () => (
    <Tabs defaultValue="mes">
      <TabsList variant="pill" size="lg" aria-label="Periodo">
        <TabsTrigger value="semana">Semana</TabsTrigger>
        <TabsTrigger value="mes">Mes</TabsTrigger>
        <TabsTrigger value="año">Año</TabsTrigger>
      </TabsList>
      <TabsContent value="semana">
        <Paragraph>Datos de la última semana.</Paragraph>
      </TabsContent>
      <TabsContent value="mes">
        <Paragraph>Datos del último mes.</Paragraph>
      </TabsContent>
      <TabsContent value="año">
        <Paragraph>Datos del último año.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

/**
 * Corre en claro (`storybook`) y en oscuro (`storybook-dark`): la talla no
 * depende de la superficie. Mide la cifra de 20px, el alto del trigger
 * (20 × 1,15 + 2 × 16 = 55px; en `md`, 16 × 1,15 + 2 × 12 = 42,4px), que el
 * indicador sigue pisando el filete de la lista y que el pill sigue centrado.
 */
export const ContratoTallaLg: Story = {
  name: 'Test — talla lg: texto de 20px y trigger de 55px',
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Tabs defaultValue="a">
        <TabsList size="lg" aria-label="Línea lg">
          <TabsTrigger value="a">Cursos</TabsTrigger>
          <TabsTrigger value="b">Rutas</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="a">
        <TabsList variant="pill" size="lg" aria-label="Pill lg">
          <TabsTrigger value="a">Semana</TabsTrigger>
          <TabsTrigger value="b">Mes</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="a">
        <TabsList aria-label="Línea md">
          <TabsTrigger value="a">Cursos</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const linea = canvas.getByRole('tablist', { name: 'Línea lg' });
    const pill = canvas.getByRole('tablist', { name: 'Pill lg' });
    const md = canvas.getByRole('tablist', { name: 'Línea md' });
    await expect(linea).toHaveClass('tabs__list--lg');
    await expect(md).not.toHaveClass('tabs__list--lg');

    await waitFor(() => {
      for (const lista of [linea, pill]) {
        for (const tab of within(lista).getAllByRole('tab')) {
          expect(getComputedStyle(tab).fontSize).toBe('20px');
          expect(tab.getBoundingClientRect().height).toBeCloseTo(55, 1);
        }
      }
      const tabMd = within(md).getByRole('tab');
      expect(getComputedStyle(tabMd).fontSize).toBe('16px');
      expect(tabMd.getBoundingClientRect().height).toBeCloseTo(42.4, 1);
    });

    // Línea: el indicador de la activa acaba donde acaba la lista (pisa su filete).
    const activa = within(linea).getByRole('tab', { selected: true });
    const indicador = getComputedStyle(activa, '::after');
    await expect(indicador.height).toBe('1px');
    const finLista = linea.getBoundingClientRect().bottom;
    const finTab = activa.getBoundingClientRect().bottom;
    await expect(finTab + parseFloat(indicador.bottom) * -1).toBeCloseTo(finLista, 1);

    // Pill: la activa queda centrada en la cápsula (mismo aire arriba que abajo).
    const caja = pill.getBoundingClientRect();
    const pastilla = within(pill).getByRole('tab', { selected: true }).getBoundingClientRect();
    await expect(pastilla.top - caja.top).toBeCloseTo(caja.bottom - pastilla.bottom, 1);
  },
};

const SECCIONES = ['Resumen', 'Itinerarios', 'Certificaciones', 'Comunidad', 'Facturación', 'Integraciones'];

/**
 * La barra horizontal que no cabe se desplaza dentro de su sitio: el filete
 * corre bajo todas las pestañas y la página no se ensancha. Las flechas del
 * teclado llevan la pestaña enfocada a la vista.
 */
export const Desborda: Story = {
  name: 'Barra que no cabe',
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Tabs defaultValue="Resumen">
        <TabsList size="lg" aria-label="Secciones del curso">
          {SECCIONES.map((s) => (
            <TabsTrigger key={s} value={s}>
              {s}
            </TabsTrigger>
          ))}
        </TabsList>
        {SECCIONES.map((s) => (
          <TabsContent key={s} value={s}>
            <Paragraph>Contenido de {s.toLowerCase()}.</Paragraph>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  ),
};

export const ContratoDesborda: Story = {
  name: 'Test — la barra que no cabe se desplaza sin desbordar la página',
  tags: ['!dev'],
  render: () => (
    <div data-testid="marco" style={{ inlineSize: '18rem' }}>
      {(['underline', 'pill'] as const).map((variant) => (
        <Tabs key={variant} defaultValue="Resumen">
          <TabsList variant={variant} size="lg" aria-label={variant}>
            {SECCIONES.map((s) => (
              <TabsTrigger key={s} value={s}>
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marco = canvas.getByTestId('marco').getBoundingClientRect();
    for (const variant of ['underline', 'pill']) {
      const lista = canvas.getByRole('tablist', { name: variant });
      const scroller = lista.parentElement!;
      await expect(scroller).toHaveClass('tabs__scroller');
      // Desplaza dentro de su sitio: más contenido que caja, y la caja no pasa
      // del marco más que el aire del anillo de foco.
      await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
      const caja = scroller.getBoundingClientRect();
      const aire = parseFloat(getComputedStyle(scroller).paddingInlineStart);
      await expect(caja.left).toBeCloseTo(marco.left - aire, 1);
      await expect(caja.right).toBeCloseTo(marco.right + aire, 1);
      // La lista (y su filete) mide lo que todas sus pestañas.
      // `scrollWidth` es entero: hasta 1px de redondeo.
      const sobra = Math.abs(lista.getBoundingClientRect().width - (scroller.scrollWidth - 2 * aire));
      await expect(sobra).toBeLessThanOrEqual(1);
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

    // Con el teclado, la última pestaña entra en la vista.
    const lista = canvas.getByRole('tablist', { name: 'underline' });
    const scroller = lista.parentElement!;
    canvas.getAllByRole('tab', { name: 'Resumen' })[0].focus();
    await userEvent.keyboard('{End}');
    const ultima = within(lista).getByRole('tab', { name: 'Integraciones' });
    await waitFor(() => {
      expect(ultima).toHaveAttribute('aria-selected', 'true');
      expect(scroller.scrollLeft).toBeGreaterThan(0);
      // Entra entera, con el aire de su anillo de foco: la barra llega al final.
      expect(scroller.scrollLeft).toBeGreaterThanOrEqual(scroller.scrollWidth - scroller.clientWidth - 1);
    });
  },
};

export const Controlled: Story = {
  name: 'Controlado',
  render: () => {
    const tabs = ['diseño', 'desarrollo', 'qa'];
    const [active, setActive] = useState('diseño');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {tabs.map((tab) => (
            <Button key={tab} size="sm" onClick={() => setActive(tab)}>
              Ir a {tab}
            </Button>
          ))}
        </div>
        <Tabs value={active} onValueChange={setActive}>
          <TabsList>
            <TabsTrigger value="diseño">Diseño</TabsTrigger>
            <TabsTrigger value="desarrollo">Desarrollo</TabsTrigger>
            <TabsTrigger value="qa">QA</TabsTrigger>
          </TabsList>
          <TabsContent value="diseño">
            <Paragraph>Artefactos de diseño: wireframes, prototipos y componentes Figma.</Paragraph>
          </TabsContent>
          <TabsContent value="desarrollo">
            <Paragraph>Código fuente, pull requests abiertos y cobertura de tests.</Paragraph>
          </TabsContent>
          <TabsContent value="qa">
            <Paragraph>Casos de prueba, bugs reportados y estado de regresiones.</Paragraph>
          </TabsContent>
        </Tabs>
      </div>
    );
  },
};

export const WithDisabled: Story = {
  name: 'Con tab deshabilitado',
  render: () => (
    <Tabs defaultValue="activo">
      <TabsList>
        <TabsTrigger value="activo">Activo</TabsTrigger>
        <TabsTrigger value="deshabilitado" disabled>
          Sin acceso
        </TabsTrigger>
        <TabsTrigger value="otro">Otro</TabsTrigger>
      </TabsList>
      <TabsContent value="activo">
        <Paragraph>Este tab está activo y accesible.</Paragraph>
      </TabsContent>
      <TabsContent value="deshabilitado">
        <Paragraph>Este contenido no debería ser accesible.</Paragraph>
      </TabsContent>
      <TabsContent value="otro">
        <Paragraph>Un tercer tab disponible.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

export const TestContrato: Story = {
  name: 'Test — rol, activación y teclado',
  tags: ['!dev'],
  render: () => (
    <Tabs defaultValue="general">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="seguridad">Seguridad</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
        <Paragraph>Contenido general.</Paragraph>
      </TabsContent>
      <TabsContent value="seguridad">
        <Paragraph>Contenido de seguridad.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const general = canvas.getByRole('tab', { name: 'General' });
    const seguridad = canvas.getByRole('tab', { name: 'Seguridad' });

    await expect(general).toHaveAttribute('aria-selected', 'true');
    await expect(seguridad).toHaveAttribute('aria-selected', 'false');

    general.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(seguridad).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByText('Contenido de seguridad.')).toBeVisible();
  },
};

/**
 * Con más de un juego de pestañas en la página, cada barra necesita nombre:
 * `aria-label` (o `aria-labelledby`) va directo al `role="tablist"`.
 */
export const ListaConNombre: Story = {
  name: 'Lista con nombre accesible',
  render: () => (
    <Tabs defaultValue="general">
      <TabsList aria-label="Ajustes de la cuenta">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="seguridad">Seguridad</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
        <Paragraph>Contenido general.</Paragraph>
      </TabsContent>
      <TabsContent value="seguridad">
        <Paragraph>Contenido de seguridad.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
};

export const ContratoListaPassthrough: Story = {
  name: 'Test — TabsList reenvía aria-*, id y data-*',
  tags: ['!dev'],
  render: () => (
    <Tabs defaultValue="general">
      <TabsList aria-label="Ajustes de la cuenta" id="barra" data-zona="ajustes">
        <TabsTrigger value="general">General</TabsTrigger>
      </TabsList>
      <TabsContent value="general">
        <Paragraph>Contenido general.</Paragraph>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const lista = within(canvasElement).getByRole('tablist', { name: 'Ajustes de la cuenta' });
    await expect(lista).toHaveClass('tabs__list');
    await expect(lista).toHaveAttribute('id', 'barra');
    await expect(lista).toHaveAttribute('data-zona', 'ajustes');
  },
};
