import { describe, expect, it } from 'vitest';
import { bookDemoAppointment, cancelDemoAppointment, demoDates, demoSlots, type DemoBookingInput } from '@/lib/demo-booking';
import type { ClientAppointment } from '@/lib/appointment-rules';

const now = new Date('2026-12-03T15:00:00Z');
const input: DemoBookingInput = { service: 'Corte masculino', professional: 'Rafael — fictício', day: '2026-12-04', time: '09:00', clientName: 'Miguel Exemplo' };

describe('regras da demonstração completa', () => {
  it('confirma uma reserva fictícia sem modificar a lista de origem', () => {
    const original: ClientAppointment[] = [];
    const next = bookDemoAppointment(original, input, now);
    expect(original).toHaveLength(0);
    expect(next).toHaveLength(1);
    expect(next[0]).toMatchObject({ status: 'confirmed', clientName: 'Miguel Exemplo', startsAt: '2026-12-04T12:00:00.000Z' });
  });
  it('impede reserva duplicada no mesmo profissional e horário', () => {
    const next = bookDemoAppointment([], input, now);
    expect(() => bookDemoAppointment(next, input, now)).toThrow();
    expect(next).toHaveLength(1);
  });
  it('bloqueia sobreposição pela duração do serviço', () => {
    const next = bookDemoAppointment([], input, now);
    expect(() => bookDemoAppointment(next, { ...input, time: '09:30' }, now)).toThrow();
    expect(bookDemoAppointment(next, { ...input, time: '10:00' }, now)).toHaveLength(2);
  });
  it('permite o mesmo horário em outro profissional', () => {
    const next = bookDemoAppointment([], input, now);
    expect(bookDemoAppointment(next, { ...input, professional: 'André — fictício' }, now)).toHaveLength(2);
  });
  it('cancela imediatamente e preserva o registro e histórico', () => {
    const next = bookDemoAppointment([], input, now);
    const cancelled = cancelDemoAppointment(next, next[0]?.id ?? '', now);
    expect(cancelled).toHaveLength(1);
    expect(cancelled[0]).toEqual({ ...next[0], status: 'cancelled' });
    expect(next[0]?.status).toBe('confirmed');
  });
  it('libera o horário cancelado e permite nova reserva sem apagar o anterior', () => {
    const next = bookDemoAppointment([], input, now);
    const cancelled = cancelDemoAppointment(next, next[0]?.id ?? '', now);
    expect(demoSlots(cancelled, input.professional, input.day, input.service, now).find((s) => s.time === '09:00')?.available).toBe(true);
    const rebooked = bookDemoAppointment(cancelled, input, now);
    expect(rebooked.map((a) => a.status)).toEqual(['confirmed', 'cancelled']);
    expect(new Set(rebooked.map((a) => a.id)).size).toBe(2);
  });
  it('impede cancelamento duplicado', () => {
    const next = bookDemoAppointment([], input, now);
    const id = next[0]?.id ?? '';
    expect(() => cancelDemoAppointment(cancelDemoAppointment(next, id, now), id, now)).toThrow();
  });
  it('impede cancelamento de horário passado', () => {
    const next = bookDemoAppointment([], input, now);
    expect(() => cancelDemoAppointment(next, next[0]?.id ?? '', new Date('2026-12-05T15:00:00Z'))).toThrow();
  });
  it('não aceita telefone ou identidade pessoal livre na reserva', () => {
    expect(() => bookDemoAppointment([], { ...input, clientName: 'Nome pessoal não autorizado' }, now)).toThrow();
  });
  it('não oferece domingos nem permite data fora da demonstração', () => {
    expect(demoDates(now)).not.toContain('2026-12-06');
    expect(() => bookDemoAppointment([], { ...input, day: '2026-12-06' }, now)).toThrow();
    expect(() => bookDemoAppointment([], { ...input, day: '2026-11-30' }, now)).toThrow();
  });
});