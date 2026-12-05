import { describe, expect, it } from 'vitest';
import type { ClientAppointment } from '@/lib/appointment-rules';
import { addCancellationNotification, appointmentDay, dashboardMetrics, filterDashboardAppointments } from '@/lib/demo-dashboard';

const now = new Date('2026-12-05T20:48:00Z');
const records: ClientAppointment[] = [
  { id: 'future', clientName: 'Miguel Exemplo', service: 'Corte masculino', professional: 'Rafael — fictício', startsAt: '2026-12-08T17:00:00Z', status: 'confirmed' },
  { id: 'cancelled', clientName: 'Pedro Exemplo', service: 'Barba completa', professional: 'André — fictício', startsAt: '2026-12-07T13:00:00Z', status: 'cancelled' },
  { id: 'past', clientName: 'Lucas Exemplo', service: 'Acabamento', professional: 'Rafael — fictício', startsAt: '2026-12-03T18:00:00Z', status: 'confirmed' },
];
const emptyFilters = { search: '', status: '', professional: '', day: '' };

describe('indicadores e filtros do painel fictício', () => {
  it('calcula o total dos registros sem apagar cancelados', () => { expect(dashboardMetrics(records, now).total).toBe(3); });
  it('conta confirmados inclusive passados', () => { expect(dashboardMetrics(records, now).confirmed).toBe(2); });
  it('conta cancelados', () => { expect(dashboardMetrics(records, now).cancelled).toBe(1); });
  it('considera próximos somente confirmados e futuros', () => { expect(dashboardMetrics(records, now).upcoming.map((a) => a.id)).toEqual(['future']); });
  it('calcula a taxa a partir de cancelados sobre total', () => { expect(dashboardMetrics(records, now).cancellationRate).toBeCloseTo(100 / 3); });
  it('não divide por zero em agenda vazia', () => { expect(dashboardMetrics([], now).cancellationRate).toBe(0); });
  it('atualiza indicadores depois de cancelamento', () => {
    expect(dashboardMetrics(records.map((a) => a.id === 'future' ? { ...a, status: 'cancelled' } : a), now)).toMatchObject({ total: 3, confirmed: 1, cancelled: 2, upcoming: [] });
  });
  it('pesquisa pelo nome sem diferenciar maiúsculas e acentos', () => { expect(filterDashboardAppointments(records, { ...emptyFilters, search: '  MÍGUEL  ' }).map((a) => a.id)).toEqual(['future']); });
  it('filtra confirmados', () => { expect(filterDashboardAppointments(records, { ...emptyFilters, status: 'confirmed' }).map((a) => a.id)).toEqual(['past', 'future']); });
  it('filtra cancelados', () => { expect(filterDashboardAppointments(records, { ...emptyFilters, status: 'cancelled' }).map((a) => a.id)).toEqual(['cancelled']); });
  it('filtra por profissional', () => { expect(filterDashboardAppointments(records, { ...emptyFilters, professional: 'André — fictício' }).map((a) => a.id)).toEqual(['cancelled']); });
  it('combina data e demais filtros', () => { expect(filterDashboardAppointments(records, { search: 'Miguel', status: 'confirmed', professional: 'Rafael — fictício', day: '2026-12-08' }).map((a) => a.id)).toEqual(['future']); });
  it('usa data local de Brasília na virada do dia', () => { expect(appointmentDay('2026-12-08T01:00:00Z')).toBe('2026-12-07'); });
  it('ordena por data e horário sem modificar os registros de origem', () => {
    expect(filterDashboardAppointments(records, emptyFilters).map((a) => a.id)).toEqual(['past', 'cancelled', 'future']);
    expect(records.map((a) => a.id)).toEqual(['future', 'cancelled', 'past']);
  });
});

describe('histórico de notificações simuladas', () => {
  const cancelled = records.find((a) => a.id === 'cancelled');
  it('registra o instante do cancelamento como nova notificação', () => {
    if (!cancelled) throw new Error('Fixture ausente');
    expect(addCancellationNotification([], cancelled, now)).toEqual([{ appointment: cancelled, cancelledAt: '2026-12-05T20:48:00.000Z', read: false }]);
  });
  it('não duplica o mesmo cancelamento nem substitui o horário original', () => {
    if (!cancelled) throw new Error('Fixture ausente');
    const first = addCancellationNotification([], cancelled, now);
    expect(addCancellationNotification(first, cancelled, new Date('2026-12-06T12:00:00Z'))).toBe(first);
    expect(first).toHaveLength(1);
  });
  it('não gera notificação para um agendamento confirmado', () => {
    const confirmed = records.find((a) => a.id === 'future');
    if (!confirmed) throw new Error('Fixture ausente');
    expect(addCancellationNotification([], confirmed, now)).toHaveLength(0);
  });
});