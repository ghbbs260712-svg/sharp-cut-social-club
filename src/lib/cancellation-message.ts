import type { ClientAppointment } from '@/lib/appointment-rules';

export function cancellationMessage(appointment: ClientAppointment) {
  const date = new Date(appointment.startsAt);
  const day = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(date);
  return `BARBER CLUB — CANCELAMENTO DE AGENDAMENTO\n\nO cliente ${appointment.clientName} cancelou seu agendamento.\n\nServiço: ${appointment.service}\nProfissional: ${appointment.professional}\nData: ${day}\nHorário: ${time}\n\nO horário está disponível novamente na agenda.`;
}