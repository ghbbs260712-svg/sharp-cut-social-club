import { z } from 'zod';
import { whatsappSchema } from '@/lib/appointment-rules';

const photo = z.union([z.literal(''), z.url().startsWith('https://')]);
export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  whatsapp: whatsappSchema,
  avatarUrl: photo,
  preferences: z.string().trim().max(300),
});
export const shopSchema = z.object({ name: z.string().trim().min(2).max(100) });
export const settingsSchema = z.object({ shopId: z.uuid(), whatsapp: whatsappSchema });
export const professionalSchema = z.object({ shopId: z.uuid(), id: z.uuid().optional(), name: z.string().trim().min(2).max(100), specialties: z.string().trim().max(300), avatarUrl: photo });
export const slotSchema = z.object({ shopId: z.uuid(), professionalId: z.uuid(), startsAt: z.iso.datetime(), endsAt: z.iso.datetime() }).refine((s) => Date.parse(s.endsAt) > Date.parse(s.startsAt), 'O fim deve ser depois do início.');
export const bookingSchema = z.object({ slotId: z.uuid(), service: z.enum(['Corte masculino', 'Barba completa', 'Acabamento']) });
export const cancellationSchema = z.object({ id: z.uuid() });
export const barberLinkSchema = z.object({ professionalId: z.uuid(), userId: z.uuid() });