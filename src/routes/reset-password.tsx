import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { PageIntro, pageHead } from '@/components/barber-site';

export const Route = createFileRoute('/reset-password')({ head: () => pageHead('Recuperar acesso', 'Recupere com segurança o acesso à sua conta BARBER CLUB.'), component: ResetPassword });
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get('type') === 'recovery') setRecovery(true);
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === 'PASSWORD_RECOVERY') setRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true); setMessage('');
    try {
      if (recovery) {
        const { error } = await supabase.auth.updateUser({ password: String(form.get('password') ?? '') });
        setMessage(error ? 'Não foi possível atualizar. Solicite um novo link se ele expirou.' : 'Senha atualizada. Você já pode acessar sua conta.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(String(form.get('email') ?? ''), { redirectTo: `${window.location.origin}/reset-password` });
        setMessage(error ? 'Não foi possível enviar o e-mail. Tente novamente mais tarde.' : 'Se houver uma conta com este e-mail, você receberá um link para redefinir a senha.');
      }
    } catch { setMessage('Não foi possível conectar. Tente novamente.'); }
    finally { setPending(false); }
  }
  return <><PageIntro eyebrow="Área do cliente" title="Recuperar acesso" description="Sua senha permanece protegida." /><section className="section"><div className="site-container"><form className="account-form account-access" onSubmit={submit}>
    {recovery ? <label>Nova senha<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label> : <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>}
    <Button type="submit" variant="gold" disabled={pending}>{pending ? 'Aguarde…' : recovery ? 'Salvar nova senha' : 'Enviar link de recuperação'}</Button>
    {message && <p role="status" className="appointment-intro">{message}</p>}
    <Button variant="editorial" asChild><Link to="/conta">Voltar à conta</Link></Button>
  </form></div></section></>;
}