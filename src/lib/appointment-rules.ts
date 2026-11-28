import { z } from 'zod';

export const whatsappSchema = z
  .string()
  .trim()
  .min(1, 'Informe o WhatsApp utilizado no agendamento.')
  .max(20, 'O número deve ter no máximo 20 caracteres.')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return /^[0-9+()\s.-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
  }, 'Informe um WhatsApp válido, com DDD.');

export const appointmentStatusLabels = {
  confirmed: 'Confirmado',
  cancellation_requested: 'Cancelamento solicitado',
  cancelled: 'Cancelado',
} as const;

export type AppointmentStatus = keyof typeof appointmentStatusLabels;

export interface ClientAppointment {
  id: string;
  clientName: string;
  service: string;
  professional: string;
  startsAt: string;
  status: AppointmentStatus;
}

export function canRequestCancellation(
  appointment: Pick<ClientAppointment, 'startsAt' | 'status'>,
  now = new Date(),
) {
  const startTime = Date.parse(appointment.startsAt);
  return (
    appointment.status === 'confirmed' &&
    Number.isFinite(startTime) &&
    startTime > now.getTime()
  );
}
