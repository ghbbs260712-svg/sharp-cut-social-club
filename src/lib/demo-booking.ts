import { addMinutes, areIntervalsOverlapping } from 'date-fns';
import { canRequestCancellation, type ClientAppointment } from '@/lib/appointment-rules';
import { bookingServices } from '@/lib/service-catalog';

export const demoProfessionals = ['Rafael — fictício', 'André — fictício'];
export const demoNames = ['Lucas Exemplo', 'Miguel Exemplo', 'Pedro Exemplo'];
export const demoWhatsapp = '(00) 90000-0000';

export function demoDates(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const start = new Date(`${part('year')}-${part('month')}-${part('day')}T12:00:00Z`);
  return Array.from({ length: 21 }, (_, i) => {
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + i + 1);
    return day.toISOString().slice(0, 10);
  }).filter((day) => new Date(`${day}T12:00:00Z`).getUTCDay() !== 0);
}

export function demoSlotStart(day: string, time: string) {
  return new Date(`${day}T${time}:00-03:00`).toISOString();
}

function duration(service: string) {
  return bookingServices.find((s) => s.name === service)?.durationMinutes ?? 40;
}

export function demoSlots(appointments: ClientAppointment[], professional: string, day: string, service: string, now = new Date()) {
  if (!demoDates(now).includes(day) || !demoProfessionals.includes(professional)) return [];
  const closingMinutes = new Date(`${day}T12:00:00Z`).getUTCDay() === 6 ? 18 * 60 : 20 * 60;
  const result: { time: string; startsAt: string; available: boolean }[] = [];
  for (let minutes = 9 * 60; minutes + duration(service) <= closingMinutes; minutes += 30) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    const startsAt = demoSlotStart(day, time);
    const start = new Date(startsAt);
    const interval = { start, end: addMinutes(start, duration(service)) };
    const occupied = appointments.some((a) => a.professional === professional && a.status !== 'cancelled' && areIntervalsOverlapping(interval, { start: new Date(a.startsAt), end: addMinutes(new Date(a.startsAt), duration(a.service)) }));
    result.push({ time, startsAt, available: start > now && !occupied });
  }
  return result;
}

export interface DemoBookingInput {
  service: string;
  professional: string;
  day: string;
  time: string;
  clientName: string;
}

export function bookDemoAppointment(appointments: ClientAppointment[], input: DemoBookingInput, now = new Date()): ClientAppointment[] {
  if (!demoNames.includes(input.clientName) || !bookingServices.some((s) => s.name === input.service)) throw new Error('Selecione os dados fictícios da demonstração.');
  const slot = demoSlots(appointments, input.professional, input.day, input.service, now).find((s) => s.time === input.time && s.available);
  if (!slot) throw new Error('Este horário não está disponível. Escolha outro horário.');
  return [{ id: `demo-reservation-${appointments.length + 1}`, clientName: input.clientName, service: input.service, professional: input.professional, startsAt: slot.startsAt, status: 'confirmed' }, ...appointments];
}

export function cancelDemoAppointment(appointments: ClientAppointment[], id: string, now = new Date()): ClientAppointment[] {
  const appointment = appointments.find((a) => a.id === id);
  if (!appointment || !canRequestCancellation(appointment, now)) throw new Error('Este agendamento não pode mais ser cancelado.');
  return appointments.map((a) => a.id === id ? { ...a, status: 'cancelled' } : a);
}