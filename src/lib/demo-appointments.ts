import type { ClientAppointment } from '@/lib/appointment-rules';
import { demoDates, demoSlotStart } from '@/lib/demo-booking';

/** Fresh, phone-free examples; created only after entering demo mode. */
export function createDemoAppointments(now = new Date()): ClientAppointment[] {
  const dates = demoDates(now);
  const atDay = (offset: number, hour: number) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + offset);
    date.setUTCHours(hour + 3, 0, 0, 0);
    return date.toISOString();
  };

  return [
    { id: 'demo-cut', clientName: 'Lucas Exemplo', service: 'Corte masculino', professional: 'Rafael — fictício', startsAt: dates[1] ? demoSlotStart(dates[1], '14:00') : atDay(2, 14), status: 'confirmed' },
    { id: 'demo-beard', clientName: 'Lucas Exemplo', service: 'Barba completa', professional: 'André — fictício', startsAt: dates[4] ? demoSlotStart(dates[4], '10:00') : atDay(5, 10), status: 'confirmed' },
    { id: 'demo-past', clientName: 'Lucas Exemplo', service: 'Acabamento', professional: 'Rafael — fictício', startsAt: atDay(-3, 16), status: 'confirmed' },
  ];
}