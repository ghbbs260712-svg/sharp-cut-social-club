import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

// Run against dedicated temporary fixtures, never user appointments.
const url = process.env['ACCOUNT_TEST_URL'];
const key = process.env['ACCOUNT_TEST_KEY'];
const token = process.env['ACCOUNT_TEST_TOKEN'];
const fixture = process.env['ACCOUNT_TEST_FOREIGN_APPOINTMENT'];
const cancelled = process.env['ACCOUNT_TEST_CANCELLED_APPOINTMENT'];
const past = process.env['ACCOUNT_TEST_PAST_APPOINTMENT'];
const foreignShop = process.env['ACCOUNT_TEST_FOREIGN_SHOP'];
let testClient: SupabaseClient | undefined;

describe.skipIf(!url || !key || !token || !fixture || !cancelled || !past || !foreignShop)('permissões e cancelamento no banco', () => {
  function client() {
    if (!url || !key || !token) throw new Error('Missing test credentials');
    testClient ??= createClient(url, key, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    return testClient;
  }

  it('não lê agendamento de outro cliente e outra barbearia', async () => {
    const result = await client().from('appointments').select('id').eq('id', fixture);
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
  it('não cancela agendamento de outro cliente', async () => {
    const result = await client().rpc('cancel_appointment', { p_id: fixture });
    expect(result.error).not.toBeNull();
  });
  it('não cancela duas vezes', async () => {
    const result = await client().rpc('cancel_appointment', { p_id: cancelled });
    expect(result.error).not.toBeNull();
  });
  it('não cancela horário passado', async () => {
    const result = await client().rpc('cancel_appointment', { p_id: past });
    expect(result.error).not.toBeNull();
  });
  it('não lê o WhatsApp privado de outro proprietário', async () => {
    const result = await client().from('shop_notification_settings').select('shop_id').eq('shop_id', foreignShop);
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
  it('não assume administração de outra barbearia', async () => {
    const result = await client().rpc('owns_shop', { p_shop: foreignShop });
    expect(result.error).toBeNull();
    expect(result.data).toBe(false);
  });
  it('mantém registro cancelado e um único histórico', async () => {
    const db = client();
    const result = await db.from('appointments').select('status').eq('id', cancelled).single();
    expect(result.data?.['status']).toBe('cancelled');
    const history = await db.from('cancellation_history').select('id').eq('appointment_id', cancelled);
    expect(history.error).toBeNull();
    expect(history.data).toHaveLength(1);
  });
  it('libera o horário cancelado para outra reserva', async () => {
    const db = client();
    const appointment = await db.from('appointments').select('slot_id').eq('id', cancelled).single();
    const slot = appointment.data?.['slot_id'];
    expect(slot).toBeTruthy();
    const available = await db.rpc('available_slots');
    expect(available.error).toBeNull();
    expect(available.data?.some((row: { id: string }) => row.id === slot)).toBe(true);
  });
  it('não altera configuração privada de outra barbearia', async () => {
    const result = await client().from('shop_notification_settings').update({ owner_whatsapp: '11000000000' }).eq('shop_id', foreignShop).select('shop_id');
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
});