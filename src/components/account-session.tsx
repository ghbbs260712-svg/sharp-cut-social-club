import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

const SessionContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });
export const useAccountSession = () => useContext(SessionContext);

export function AccountSession({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === 'SIGNED_OUT') queryClient.removeQueries({ queryKey: ['account'] });
      else void queryClient.invalidateQueries({ queryKey: ['account'] });
      void router.invalidate();
    });
    void supabase.auth.getUser().then(({ data: result }) => {
      if (active) { setUser(result.user); setLoading(false); }
    }).catch(() => { if (active) setLoading(false); });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [queryClient, router]);
  return <SessionContext.Provider value={{ user, loading }}>{children}</SessionContext.Provider>;
}