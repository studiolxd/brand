import { describe, it, expect, vi, afterEach } from 'vitest';
import { render as renderRTL, screen, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { ClockWidget, type ClockEntry } from './ClockWidget';
import { BrandMessagesProvider } from '../../messages/BrandMessagesProvider';
import { brandMessagesFixture as ES } from '../../../../.storybook/brandMessagesFixture';
import { brandMessagesFixtureEn as EN } from '../../../../.storybook/brandMessagesFixtureEn';

const Catalogo = ({ children }: { children: ReactNode }) => (
  <BrandMessagesProvider messages={ES}>{children}</BrandMessagesProvider>
);

function render(ui: React.ReactElement) {
  return renderRTL(ui, { wrapper: Catalogo });
}

/** Lo que dice el lector de un tramo: el texto que no está oculto con `aria-hidden`. */
function accessibleText(el: Element): string {
  const clon = el.cloneNode(true) as Element;
  clon.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  return clon.textContent ?? '';
}

const a = (hh: number, mm: number) => new Date(Date.UTC(2026, 2, 15, hh, mm));
const AHORA = a(10, 0);

const ABIERTO: ClockEntry[] = [
  { id: '1', start: a(8, 0), end: a(9, 30) },
  { id: '2', start: a(9, 45), end: null },
];

const CERRADO: ClockEntry[] = [{ id: '1', start: a(8, 0), end: a(9, 30) }];

afterEach(() => {
  vi.useRealTimers();
});

describe('ClockWidget', () => {
  it('con el turno cerrado ofrece fichar entrada, y solo eso', async () => {
    const entrar = vi.fn();
    const salir = vi.fn();
    render(<ClockWidget entries={CERRADO} now={AHORA} timeZone="UTC" onClockIn={entrar} onClockOut={salir} />);

    expect(screen.queryByRole('button', { name: ES.clockWidget.clockOut })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: ES.clockWidget.clockIn }));
    expect(entrar).toHaveBeenCalledTimes(1);
    expect(salir).not.toHaveBeenCalled();
  });

  it('con el turno abierto ofrece fichar salida, y solo eso', async () => {
    const salir = vi.fn();
    render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockIn={vi.fn()} onClockOut={salir} />);

    expect(screen.queryByRole('button', { name: ES.clockWidget.clockIn })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: ES.clockWidget.clockOut }));
    expect(salir).toHaveBeenCalledTimes(1);
  });

  it('el tiempo trabajado suma los tramos, con el abierto medido contra `now`', () => {
    render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
    // 90 min del tramo cerrado + 15 del abierto.
    expect(screen.getByRole('timer')).toHaveTextContent('1 h 45 min');
  });

  it('con `now` el reloj no corre', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
    act(() => {
      vi.advanceTimersByTime(120_000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent('1 h 45 min');
  });

  it('sin `now` y con el turno abierto el reloj corre solo', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(AHORA);
    render(<ClockWidget entries={ABIERTO} timeZone="UTC" onClockOut={vi.fn()} />);
    expect(screen.getByRole('timer')).toHaveTextContent('1 h 45 min');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent('1 h 46 min');
  });

  it('la tabla de tramos pinta la salida pendiente como «en curso»', () => {
    const { container } = render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
    const celdas = [...container.querySelectorAll('.clock-widget__table td')].map((td) => td.textContent);
    expect(celdas).toEqual(['08:00', '09:30', '1 h 30 min', '09:45', ES.clockWidget.running, '15 min', ES.clockWidget.total, '1 h 45 min']);
  });

  it('con un solo tramo no pinta la fila de total: no hay nada que sumar', () => {
    render(<ClockWidget entries={CERRADO} now={AHORA} timeZone="UTC" onClockIn={vi.fn()} />);
    expect(screen.queryByText(ES.clockWidget.total)).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  describe('los tramos, para el lector de pantalla', () => {
    it('son una lista con el nombre de la tabla: cada tramo, un único elemento que se lee entero', () => {
      render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
      const lista = screen.getByRole('list', { name: ES.clockWidget.entries });
      const tramos = within(lista).getAllByRole('listitem');
      expect(tramos.map((li) => accessibleText(li))).toEqual([
        'De 08:00 a 09:30, 1 hora 30 minutos',
        'Desde las 09:45, en curso, 15 minutos',
        'Total, 1 hora 45 minutos',
      ]);
    });

    it('la tabla no se recorre: dice lo mismo que la lista, que es la que se lee en las dos disposiciones', () => {
      const { container } = render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" />);
      expect(container.querySelector('.clock-widget__table table')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });

    it('la parte visible de la lista apilada no se lee dos veces', () => {
      const { container } = render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" />);
      const visibles = container.querySelectorAll('.clock-widget__stack-visual');
      expect(visibles).toHaveLength(3);
      visibles.forEach((v) => expect(v).toHaveAttribute('aria-hidden', 'true'));
    });

    it('la lista apilada pinta cada tramo como «entrada – salida» y su duración, sin partir una hora', () => {
      const { container } = render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" />);
      const [cerrado, abierto, total] = [...container.querySelectorAll('.clock-widget__stack-visual')];
      // El guion va pegado a la entrada con un espacio duro: si la línea no
      // cabe, baja la salida entera.
      expect(cerrado.textContent).toBe('08:00\u00a0– 09:301 h 30 min');
      expect([...cerrado.querySelectorAll('.clock-widget__stack-time')].map((t) => t.textContent)).toEqual(['08:00\u00a0–', '09:30']);
      expect([...abierto.querySelectorAll('.clock-widget__stack-time')].map((t) => t.textContent)).toEqual(['09:45\u00a0–', ES.clockWidget.running]);
      expect(total.textContent).toBe(`${ES.clockWidget.total}1 h 45 min`);
    });

    it('a la 01:00 el artículo concuerda: «Desde la 01:00»', () => {
      render(<ClockWidget entries={[{ id: 'n', start: a(1, 0), end: null }]} now={a(1, 30)} timeZone="UTC" />);
      expect(accessibleText(screen.getByRole('listitem'))).toBe('Desde la 01:00, en curso, 30 minutos');
    });

    it('lee las duraciones del catálogo, en el idioma de la app', () => {
      render(
        <BrandMessagesProvider messages={EN}>
          <ClockWidget entries={ABIERTO} now={AHORA} locale="en-GB" timeZone="UTC" />
        </BrandMessagesProvider>,
      );
      expect(screen.getAllByRole('listitem').map(accessibleText)).toEqual([
        'From 08:00 to 09:30, 1 hour 30 minutes',
        'Since 09:45, running, 15 minutes',
        'Total, 1 hour 45 minutes',
      ]);
    });
  });

  it('un día que no se trabaja dice por qué y no ofrece fichar', () => {
    render(<ClockWidget entries={[]} dayState="vacation" now={AHORA} onClockIn={vi.fn()} />);
    expect(screen.getByText(ES.clockWidget.vacation)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('mientras la acción está en vuelo el botón lo dice y no se puede pulsar', () => {
    render(<ClockWidget entries={ABIERTO} now={AHORA} pending onClockOut={vi.fn()} />);
    const botón = screen.getByRole('button', { name: ES.clockWidget.pending });
    expect(botón).toBeDisabled();
  });

  it('el error se anuncia', () => {
    render(<ClockWidget entries={ABIERTO} now={AHORA} error="No se pudo fichar" onClockOut={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo fichar');
  });

  it('sin manejador no pinta botón: el widget también sirve de solo lectura', () => {
    render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('timer')).toBeInTheDocument();
  });

  it('sin ningún tramo hoy no dice «0 min»: dice que no se ha fichado', () => {
    render(<ClockWidget entries={[]} now={AHORA} timeZone="UTC" onClockIn={vi.fn()} />);
    expect(screen.getByText(ES.clockWidget.notStarted)).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.queryByText(ES.clockWidget.elapsed)).not.toBeInTheDocument();
  });

  it('con algún tramo, aunque sume cero, enseña la duración', () => {
    const vacio: ClockEntry[] = [{ id: '1', start: AHORA, end: AHORA }];
    render(<ClockWidget entries={vacio} now={AHORA} timeZone="UTC" onClockIn={vi.fn()} />);
    expect(screen.getByRole('timer')).toHaveTextContent('0 min');
    expect(screen.queryByText(ES.clockWidget.notStarted)).not.toBeInTheDocument();
  });

  it('`notStartedLabel` anula el texto del catálogo', () => {
    render(<ClockWidget entries={[]} now={AHORA} notStartedLabel="Ana aún no ha fichado" />);
    expect(screen.getByText('Ana aún no ha fichado')).toBeInTheDocument();
  });

  it('`elapsedLabelHidden` quita la etiqueta de la vista pero no del lector', () => {
    const { container } = render(
      <ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" elapsedLabelHidden onClockOut={vi.fn()} />,
    );
    const etiqueta = screen.getByText(ES.clockWidget.elapsed);
    expect(etiqueta).toHaveClass('visually-hidden');
    expect(container.querySelector('.clock-widget__elapsed')).toContainElement(etiqueta);
    expect(container.querySelector('.clock-widget__elapsed-label')).toBeNull();
  });

  it('`blockActions` pinta el botón de fichar a todo el ancho', () => {
    const { rerender } = render(<ClockWidget entries={[]} now={AHORA} onClockIn={vi.fn()} blockActions />);
    expect(screen.getByRole('button', { name: ES.clockWidget.clockIn })).toHaveClass('button--block');
    rerender(<ClockWidget entries={ABIERTO} now={AHORA} onClockOut={vi.fn()} blockActions />);
    expect(screen.getByRole('button', { name: ES.clockWidget.clockOut })).toHaveClass('button--block');
    rerender(<ClockWidget entries={ABIERTO} now={AHORA} onClockOut={vi.fn()} />);
    expect(screen.getByRole('button', { name: ES.clockWidget.clockOut })).not.toHaveClass('button--block');
  });

  describe('`showTitle`', () => {
    /** Una interrupción ya terminada en un día no laborable: la pantalla de fichaje del móvil, sin acciones. */
    const INTERRUPCION_TERMINADA: ClockEntry[] = [{ id: 'i', start: a(9, 26), end: a(9, 58) }];

    it('por defecto pinta el título, y el título nombra la sección', () => {
      render(<ClockWidget entries={CERRADO} now={AHORA} timeZone="UTC" />);
      const titulo = screen.getByRole('heading', { level: 2, name: ES.clockWidget.title });
      const region = screen.getByRole('region', { name: ES.clockWidget.title });
      expect(region).toHaveAttribute('aria-labelledby', titulo.id);
      expect(region).not.toHaveAttribute('aria-label');
    });

    it('con `false` no pinta el título, pero la sección sigue llamándose igual', () => {
      render(<ClockWidget entries={CERRADO} now={AHORA} timeZone="UTC" showTitle={false} />);
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      const region = screen.getByRole('region', { name: ES.clockWidget.title });
      expect(region).toHaveAttribute('aria-label', ES.clockWidget.title);
      expect(region).not.toHaveAttribute('aria-labelledby');
    });

    it('`titleLabel` sigue siendo el nombre sin pintarse', () => {
      render(<ClockWidget entries={CERRADO} now={AHORA} showTitle={false} titleLabel="Mi jornada" />);
      expect(screen.queryByText('Mi jornada')).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Mi jornada' })).toBeInTheDocument();
    });

    it('el nombre que pone quien lo usa gana al del título', () => {
      render(<ClockWidget entries={CERRADO} now={AHORA} showTitle={false} aria-label="Fichaje de Ana" />);
      expect(screen.getByRole('region', { name: 'Fichaje de Ana' })).toBeInTheDocument();
      render(<ClockWidget entries={CERRADO} now={AHORA} aria-label="Fichaje de Luis" />);
      const region = screen.getByRole('region', { name: 'Fichaje de Luis' });
      expect(region).not.toHaveAttribute('aria-labelledby');
    });

    it('sin fecha ni línea de estado no queda cabecera: el título no deja su hueco', () => {
      const { container } = render(
        <ClockWidget entries={INTERRUPCION_TERMINADA} now={AHORA} timeZone="UTC" showTitle={false} />,
      );
      expect(container.querySelector('.clock-widget__header')).toBeNull();
      // Lo primero del widget es la cifra.
      expect(container.querySelector('.clock-widget')!.firstElementChild).toHaveClass('clock-widget__elapsed');
      expect(screen.getByRole('timer')).toHaveTextContent('32 min');
      expect(accessibleText(screen.getByRole('listitem'))).toBe('De 09:26 a 09:58, 32 minutos');
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('lo demás sale igual: la fecha, la línea de estado, la cifra, la tabla y las acciones', () => {
      const { container } = render(
        <ClockWidget
          entries={ABIERTO}
          date="domingo, 15 de marzo"
          now={AHORA}
          timeZone="UTC"
          showTitle={false}
          statusLabel="En espera"
          onClockOut={vi.fn()}
        />,
      );
      const cabecera = container.querySelector('.clock-widget__header');
      expect(cabecera).not.toBeNull();
      expect(cabecera!.firstElementChild).toHaveClass('clock-widget__date');
      expect(screen.getByRole('status')).toHaveTextContent('En espera');
      expect(screen.getByRole('timer')).toBeInTheDocument();
      expect(screen.getByRole('list', { name: ES.clockWidget.entries })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: ES.clockWidget.clockOut })).toBeInTheDocument();
    });
  });

  describe('lo que está en curso', () => {
    const INTERRUPCION: ClockEntry[] = [{ id: 'i', start: a(9, 26), end: null }];
    const PAUSA: ClockEntry[] = [{ id: '1', start: a(7, 30), end: a(10, 0) }];

    it('con `statusLabel` en `working` sale la línea del punto, como estado', () => {
      const { container } = render(
        <ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" statusLabel="Trabajando" onClockOut={vi.fn()} />,
      );
      const linea = screen.getByRole('status');
      expect(linea).toHaveTextContent('Trabajando');
      // Con un tramo abierto el punto se enciende solo.
      expect(container.querySelector('.clock-widget__dot')).toHaveClass('clock-widget__dot--open');
    });

    it('sin `statusLabel`, en `working` no hay línea: todo sigue como antes', () => {
      render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('`statusLabel` gana al rótulo del día y `statusTone` decide el punto', () => {
      const { container } = render(
        <ClockWidget entries={PAUSA} now={AHORA} timeZone="UTC" statusLabel="En pausa" statusTone="active" />,
      );
      expect(screen.getByRole('status')).toHaveTextContent('En pausa');
      expect(container.querySelector('.clock-widget__dot')).toHaveClass('clock-widget__dot--open');
    });

    it('`statusTone="neutral"` apaga el punto aunque haya un tramo abierto', () => {
      const { container } = render(
        <ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" statusLabel="En espera" statusTone="neutral" />,
      );
      expect(container.querySelector('.clock-widget__dot')).not.toHaveClass('clock-widget__dot--open');
    });

    it('con `primaryAction` no sale el botón de fichar, aunque lleguen los manejadores', async () => {
      const reanudar = vi.fn();
      const entrar = vi.fn();
      render(
        <ClockWidget
          entries={PAUSA}
          now={AHORA}
          timeZone="UTC"
          onClockIn={entrar}
          onClockOut={vi.fn()}
          primaryAction={{ label: 'Reanudar la jornada', onAction: reanudar }}
        />,
      );
      expect(screen.queryByRole('button', { name: ES.clockWidget.clockIn })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: ES.clockWidget.clockOut })).not.toBeInTheDocument();
      const boton = screen.getByRole('button', { name: 'Reanudar la jornada' });
      expect(boton).toHaveClass('button--primary');
      await userEvent.click(boton);
      expect(reanudar).toHaveBeenCalledTimes(1);
      expect(entrar).not.toHaveBeenCalled();
    });

    it('`primaryAction` respeta `pending`, `disabled`, `blockActions` y `destructive`', () => {
      const accion = { label: 'Terminar la interrupción', onAction: vi.fn(), destructive: true };
      const { rerender } = render(
        <ClockWidget entries={INTERRUPCION} now={AHORA} primaryAction={accion} blockActions disabled />,
      );
      const boton = screen.getByRole('button', { name: 'Terminar la interrupción' });
      expect(boton).toBeDisabled();
      expect(boton).toHaveClass('button--block', 'button--outline', 'button--destructive-intent');
      rerender(<ClockWidget entries={INTERRUPCION} now={AHORA} primaryAction={accion} pending />);
      expect(screen.getByRole('button', { name: ES.clockWidget.pending })).toBeDisabled();
    });

    it('un día no laborable con la interrupción en curso da la cifra viva, la fila «en curso» y la acción', () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      vi.setSystemTime(AHORA);
      render(
        <ClockWidget
          entries={INTERRUPCION}
          dayState="non-working"
          timeZone="UTC"
          statusLabel="Interrupción de la desconexión"
          primaryAction={{ label: 'Terminar la interrupción', onAction: vi.fn() }}
        />,
      );
      expect(screen.getByRole('status')).toHaveTextContent('Interrupción de la desconexión');
      expect(screen.queryByText(ES.clockWidget.nonWorking)).not.toBeInTheDocument();
      expect(screen.getByRole('timer')).toHaveTextContent('34 min');
      act(() => {
        vi.advanceTimersByTime(60_000);
      });
      expect(screen.getByRole('timer')).toHaveTextContent('35 min');
      expect(screen.getByRole('list', { name: ES.clockWidget.entries })).toBeInTheDocument();
      expect(accessibleText(screen.getByRole('listitem'))).toBe('Desde las 09:26, en curso, 35 minutos');
      expect(screen.getByRole('button', { name: 'Terminar la interrupción' })).toBeInTheDocument();
    });

    it('un día no laborable sin tramos sigue sin cifra ni tabla', () => {
      render(<ClockWidget entries={[]} dayState="non-working" now={AHORA} />);
      expect(screen.getByRole('status')).toHaveTextContent(ES.clockWidget.nonWorking);
      expect(screen.queryByRole('timer')).not.toBeInTheDocument();
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByText(ES.clockWidget.notStarted)).not.toBeInTheDocument();
    });

    it('la acción principal sale también en un día sin tramos', () => {
      render(
        <ClockWidget
          entries={[]}
          dayState="non-working"
          now={AHORA}
          primaryAction={{ label: 'Registrar una interrupción', onAction: vi.fn() }}
        />,
      );
      expect(screen.getByRole('button', { name: 'Registrar una interrupción' })).toBeInTheDocument();
    });
  });

  describe('beforeActions', () => {
    const modalidad = <label>Modalidad <select defaultValue="presencial"><option value="presencial">Presencial</option></select></label>;

    /** Los hijos de la sección que se pintan, por su clase BEM. */
    const piezas = (container: HTMLElement) =>
      [...container.querySelector('.clock-widget')!.children].map((el) => el.className.replace('clock-widget__', ''));

    it('va justo encima del botón de fichar entrada, y el pie debajo de todo', () => {
      const { container } = render(
        <ClockWidget entries={[]} now={AHORA} onClockIn={vi.fn()} beforeActions={modalidad} footer={<a href="#h">Histórico</a>} />,
      );
      expect(piezas(container)).toEqual(['header', 'not-started', 'before-actions', 'actions', 'footer']);
      expect(screen.getByRole('combobox', { name: 'Modalidad' }).closest('.clock-widget__before-actions')).not.toBeNull();
    });

    it('va encima de «Fichar salida» y encima de la tabla', () => {
      const { container } = render(<ClockWidget entries={ABIERTO} now={AHORA} onClockOut={vi.fn()} beforeActions={modalidad} />);
      expect(piezas(container)).toEqual(['header', 'elapsed', 'before-actions', 'actions', 'entries']);
    });

    it('va encima de `primaryAction`, también en un día en el que no se ficha', () => {
      const { container } = render(
        <ClockWidget
          entries={[]}
          dayState="non-working"
          now={AHORA}
          beforeActions={modalidad}
          primaryAction={{ label: 'Registrar una interrupción', onAction: vi.fn() }}
        />,
      );
      expect(piezas(container)).toEqual(['header', 'before-actions', 'actions']);
    });

    it('sin botón no se pinta: ni sin manejadores ni en un día en el que no se ficha', () => {
      const { container, rerender } = render(<ClockWidget entries={CERRADO} now={AHORA} beforeActions={modalidad} />);
      expect(container.querySelector('.clock-widget__before-actions')).toBeNull();
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
      rerender(<ClockWidget entries={[]} dayState="vacation" now={AHORA} onClockIn={vi.fn()} beforeActions={modalidad} />);
      expect(container.querySelector('.clock-widget__before-actions')).toBeNull();
    });

    it('sin `beforeActions` no deja hueco', () => {
      const { container } = render(<ClockWidget entries={[]} now={AHORA} onClockIn={vi.fn()} />);
      expect(container.querySelector('.clock-widget__before-actions')).toBeNull();
    });
  });
});
