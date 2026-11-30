import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileSchema, shopSchema, settingsSchema, professionalSchema, slotSchema, bookingSchema, cancellationSchema, barberLinkSchema } from '@/lib/account-schemas';

export const getWorkspace = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const db = context.supabase;
  const [profile, roles, shops, appointments, professionals, slots, settings, notifications, customers, schedule] = await Promise.all([
    db.from('profiles').select('*').eq('id', context.userId).maybeSingle(),
    db.from('user_roles').select('shop_id,role').eq('user_id', context.userId),
    db.from('barbershops').select('id,name'),
    db.from('appointments').select('*').order('starts_at', { ascending: false }).limit(200),
    db.from('professionals').select('*'),
    db.rpc('available_slots'),
    db.from('shop_notification_settings').select('*'),
    db.from('owner_notifications').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('profiles').select('id,full_name,whatsapp,avatar_url,service_preferences').neq('id', context.userId),
    db.from('availability_slots').select('*').order('starts_at').limit(500),
  ]);
  for (const result of [profile, roles, shops, appointments, professionals, slots, settings, notifications, customers, schedule]) {
    if (result.error) throw new Error('Não foi possível carregar sua conta. Tente novamente.');
  }
  return { userId: context.userId, profile: profile.data, roles: roles.data ?? [], shops: shops.data ?? [], appointments: appointments.data ?? [], professionals: professionals.data ?? [], slots: slots.data ?? [], settings: settings.data ?? [], notifications: notifications.data ?? [], customers: customers.data ?? [], schedule: schedule.data ?? [] };
});

export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(profileSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('profiles').upsert({ id: context.userId, full_name: data.fullName, whatsapp: data.whatsapp.replace(/\D/g, ''), avatar_url: data.avatarUrl || null, service_preferences: data.preferences });
  if (error) throw new Error('Não foi possível salvar o perfil.');
});

export const createShop = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(shopSchema).handler(async ({ data, context }) => {
  const result = await context.supabase.rpc('create_barbershop', { p_name: data.name });
  if (result.error) throw new Error('Não foi possível criar a barbearia.');
  return result.data;
});

export const saveNotificationSettings = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(settingsSchema).handler(async ({ data, context }) => {
  const { data: owner, error: roleError } = await context.supabase.rpc('owns_shop', { p_shop: data.shopId });
  if (roleError || !owner) throw new Error('Acesso restrito ao proprietário desta barbearia.');
  const { error } = await context.supabase.from('shop_notification_settings').upsert({ shop_id: data.shopId, owner_whatsapp: data.whatsapp.replace(/\D/g, ''), updated_at: new Date().toISOString() });
  if (error) throw new Error('Não foi possível salvar o WhatsApp privado.');
});

export const saveProfessional = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(professionalSchema).handler(async ({ data, context }) => {
  const { data: owner, error: roleError } = await context.supabase.rpc('owns_shop', { p_shop: data.shopId });
  if (roleError || !owner) throw new Error('Acesso restrito ao proprietário desta barbearia.');
  const fields = { name: data.name, specialties: data.specialties, avatar_url: data.avatarUrl || null };
  const result = data.id
    ? await context.supabase.from('professionals').update(fields).eq('id', data.id).eq('shop_id', data.shopId).select('id').single()
    : await context.supabase.from('professionals').insert({ ...fields, shop_id: data.shopId }).select('id').single();
  if (result.error) throw new Error('Não foi possível salvar o profissional.');
});

export const addSlot = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(slotSchema).handler(async ({ data, context }) => {
  if (Date.parse(data.startsAt) <= Date.now()) throw new Error('Escolha um horário futuro.');
  const { error } = await context.supabase.from('availability_slots').insert({ shop_id: data.shopId, professional_id: data.professionalId, starts_at: data.startsAt, ends_at: data.endsAt });
  if (error) throw new Error('Não foi possível criar o horário. Confira o profissional e se há outro horário sobreposto.');
});

export const bookAppointment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(bookingSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc('book_slot', { p_slot: data.slotId, p_service: data.service });
  if (error) throw new Error('Horário indisponível ou perfil incompleto. Confira seu nome e WhatsApp.');
});

export const cancelAppointment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(cancellationSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc('cancel_appointment', { p_id: data.id });
  if (error) throw new Error('Este agendamento não pode ser cancelado. Confira se é seu, futuro e ainda ativo.');
  return { cancelled: true, notification: 'not_configured' as const };
});

export const linkBarber = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(barberLinkSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc('link_barber', { p_professional: data.professionalId, p_user: data.userId });
  if (error) throw new Error('Não foi possível vincular a conta à sua barbearia.');
});