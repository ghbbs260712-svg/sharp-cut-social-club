import { describe, expect, it } from 'vitest';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

describe('WhatsApp booking destination', () => {
  it('opens WhatsApp sharing without inventing a recipient', () => {
    const url = new URL(buildWhatsAppUrl('Corte masculino'));
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/');
    expect(url.searchParams.get('text')).toContain('Corte masculino');
  });
  it('preserves the chosen beard service in the message', () => {
    expect(new URL(buildWhatsAppUrl('Barba completa')).searchParams.get('text')).toContain('Barba completa');
  });
  it('does not use the fictional display phone as a recipient', () => {
    expect(new URL(buildWhatsAppUrl('Acabamento', '(00) 90000-0128')).pathname).toBe('/');
  });
});