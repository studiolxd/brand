import { describe, it, expect, vi, afterEach } from 'vitest';
import { render as renderRTL, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { ClockWidget, type ClockEntry } from './ClockWidget';
import { BrandMessagesProvider } from '../../messages/BrandMessagesProvider';
import { brandMessagesFixture as ES } from '../../../../.storybook/brandMessagesFixture';

const Catalogo = ({ children }: { children: ReactNode }) => (
  <BrandMessagesProvider messages={ES}>{children}</BrandMessagesProvider>
);

function render(ui: React.ReactElement) {
  return renderRTL(ui, { wrapper: Catalogo });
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
    render(<ClockWidget entries={ABIERTO} now={AHORA} timeZone="UTC" onClockOut={vi.fn()} />);
    const tabla = screen.getByRole('table', { name: ES.clockWidget.entries });
    expect(tabla).toBeInTheDocument();
    expect(screen.getByText(ES.clockWidget.running)).toBeInTheDocument();
  });

  it('con un solo tramo no pinta la fila de total: no hay nada que sumar', () => {
    render(<ClockWidget entries={CERRADO} now={AHORA} timeZone="UTC" onClockIn={vi.fn()} />);
    expect(screen.queryByText(ES.clockWidget.total)).not.toBeInTheDocument();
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
      expect(screen.getByRole('table', { name: ES.clockWidget.entries })).toBeInTheDocument();
      expect(screen.getByText(ES.clockWidget.running)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Terminar la interrupción' })).toBeInTheDocument();
    });

    it('un día no laborable sin tramos sigue sin cifra ni tabla', () => {
      render(<ClockWidget entries={[]} dayState="non-working" now={AHORA} />);
      expect(screen.getByRole('status')).toHaveTextContent(ES.clockWidget.nonWorking);
      expect(screen.queryByRole('timer')).not.toBeInTheDocument();
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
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
});
