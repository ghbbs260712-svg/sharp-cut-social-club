import { describe, expect, it } from 'vitest';
import { cancellationMessage } from '@/lib/cancellation-message';

describe('dados do aviso de cancelamento', () => {
  it('inclui cliente, serviço, profissional, data e horário em Brasília', () => {
    const result = cancellationMessage({ id: 'example', clientName: 'Lucas Silva', service: 'Corte masculino', professional: 'Rafael', startsAt: '2026-12-01T17:00:00Z', status: 'cancelled' });
    expect(result).toContain('Lucas Silva');
    expect(result).toContain('Corte masculino');
    expect(result).toContain('Rafael');
    expect(result).toContain('01/12/2026');
    expect(result).toContain('14:00');
  });
});