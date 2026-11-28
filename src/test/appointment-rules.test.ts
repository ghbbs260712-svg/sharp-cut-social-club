import { describe, expect, it } from 'vitest';
import { canRequestCancellation, whatsappSchema } from '@/lib/appointment-rules';

describe('WhatsApp do agendamento', () => {
  it.each(['(11) 99999-8888', '+55 11 99999-8888', '11999998888'])(
    'aceita um número válido: %s',
    (value) => {
      expect(whatsappSchema.safeParse(value).success).toBe(true);
    },
  );

  it.each(['', '1199999', 'telefone de contato', '1234567890123456'])(
    'rejeita uma entrada inválida: %s',
    (value) => {
      expect(whatsappSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe('regra de cancelamento', () => {
  const now = new Date('2026-11-28T12:00:00.000Z');

  it('permite cancelar um agendamento confirmado no futuro', () => {
    expect(canRequestCancellation({ startsAt: '2026-11-28T13:00:00.000Z', status: 'confirmed' }, now)).toBe(true);
  });

  it('não permite cancelar um agendamento que já aconteceu', () => {
    expect(canRequestCancellation({ startsAt: '2026-11-28T11:00:00.000Z', status: 'confirmed' }, now)).toBe(false);
  });

  it('não permite cancelar no instante do agendamento', () => {
    expect(canRequestCancellation({ startsAt: '2026-11-28T12:00:00.000Z', status: 'confirmed' }, now)).toBe(false);
  });

  it.each(['cancellation_requested', 'cancelled'] as const)(
    'não permite repetir o cancelamento com status %s',
    (status) => {
      expect(canRequestCancellation({ startsAt: '2026-11-28T13:00:00.000Z', status }, now)).toBe(false);
    },
  );

  it('não permite cancelar um horário inválido', () => {
    expect(canRequestCancellation({ startsAt: 'data inválida', status: 'confirmed' }, now)).toBe(false);
  });
});
