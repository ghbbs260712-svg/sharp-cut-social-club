import type { ClientAppointment } from '@/lib/appointment-rules';

export interface DemoNotification {
  appointment: ClientAppointment;
  cancelledAt: string;
  read: boolean;
}

export function appointmentDay(startsAt: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(startsAt));
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function dashboardMetrics(appointments: ClientAppointment[], now = new Date()) {
  const total = appointments.length;
  const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
  const cancelled = appointments.filter((a) => a.status === 'cancelled').length;
  const upcoming = appointments.filter((a) => a.status === 'confirmed' && Date.parse(a.startsAt) > now.getTime()).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return { total, confirmed, cancelled, upcoming, cancellationRate: total ? cancelled / total * 100 : 0 };
}

export interface DashboardFilters { search: string; status: string; professional: string; day: string }

export function filterDashboardAppointments(appointments: ClientAppointment[], filters: DashboardFilters) {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const query = normalize(filters.search.trim());
  return appointments.filter((a) => normalize(a.clientName).includes(query)
    && (!filters.status || a.status === filters.status)
    && (!filters.professional || a.professional === filters.professional)
    && (!filters.day || appointmentDay(a.startsAt) === filters.day))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function addCancellationNotification(notifications: DemoNotification[], appointment: ClientAppointment, now = new Date()): DemoNotification[] {
  if (appointment.status !== 'cancelled' || notifications.some((n) => n.appointment.id === appointment.id)) return notifications;
  return [{ appointment: { ...appointment }, cancelledAt: now.toISOString(), read: false }, ...notifications];
}

export function demoCancellationPreview(appointment: ClientAppointment) {
  const date = new Date(appointment.startsAt);
  const day = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(date);
  return `Olá! Um agendamento foi cancelado.\n\nCliente: ${appointment.clientName}\nServiço: ${appointment.service}\nProfissional: ${appointment.professional}\nData: ${day}\nHorário: ${time}\n\nO horário foi liberado na agenda.`;
}