import type { CompleteBrandMessages } from '../BrandMessages';

/** El castellano de respaldo del espacio `clockWidget` (ver `../brandMessagesEs.ts`). */
export const clockWidgetEs: CompleteBrandMessages['clockWidget'] = {
  title: 'Fichaje',
  clockIn: 'Fichar entrada',
  clockOut: 'Fichar salida',
  pending: 'Fichando…',
  elapsed: 'Trabajado hoy',
  notStarted: 'No has fichado aún',
  entries: 'Fichajes de hoy',
  in: 'Entrada',
  out: 'Salida',
  duration: 'Duración',
  running: 'en curso',
  total: 'Total',
  nonWorking: 'Día no laborable',
  vacation: 'Día de vacaciones',
  absence: 'Día de ausencia',
  durationValue: (hours, minutes) =>
    hours === 0 ? `${minutes} min` : minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`,
  durationSpoken: (hours, minutes) => {
    const h = `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    const m = `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    return hours === 0 ? m : minutes === 0 ? h : `${h} ${m}`;
  },
  entryLabel: (start, end, duration) => `De ${start} a ${end}, ${duration}`,
  // «desde la 01:00», «desde las 10:45»: el artículo concuerda con la hora.
  entryRunningLabel: (start, duration) =>
    `Desde ${/^0?1\D/.test(start) ? 'la' : 'las'} ${start}, en curso, ${duration}`,
};
