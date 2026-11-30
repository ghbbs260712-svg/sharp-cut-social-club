REVOKE UPDATE ON public.professionals FROM authenticated;
GRANT UPDATE(name,avatar_url,specialties) ON public.professionals TO authenticated;
REVOKE INSERT ON public.professionals FROM authenticated;
GRANT INSERT(shop_id,name,avatar_url,specialties) ON public.professionals TO authenticated;