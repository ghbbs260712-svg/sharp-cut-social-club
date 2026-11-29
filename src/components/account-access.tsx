import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';

export function AccountAccess() {
  const [signup, setSignup] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');
    setPending(true); setMessage('');
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/conta`, data: { full_name: String(form.get('fullName') ?? '') } } });
        if (error) setMessage('Não foi possível cadastrar. Confira os dados ou tente novamente mais tarde.');
        else if (!data.session) setMessage('Confira seu e-mail e confirme o cadastro antes de entrar.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMessage('Não foi possível entrar. Confira o e-mail, a senha e a confirmação do cadastro.');
      }
    } catch { setMessage('Não foi possível conectar. Tente novamente.'); }
    finally { setPending(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setPending(true); setMessage('');
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/conta` });
      if (result.error) setMessage('Não foi possível entrar com esta conta. Tente novamente.');
    } catch { setMessage('Não foi possível conectar. Tente novamente.'); }
    finally { setPending(false); }
  }
  return <div className="account-access">
    <h2>{signup ? 'Crie sua conta' : 'Entre na sua conta'}</h2>
    <p className="appointment-intro">Seus dados e horários ficam disponíveis somente para você e para a barbearia responsável.</p>
    <form className="account-form" onSubmit={submit}>
      {signup && <label>Nome completo<input name="fullName" required minLength={2} maxLength={100} autoComplete="name" /></label>}
      <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
      <label>Senha<input name="password" type="password" minLength={8} required autoComplete={signup ? 'new-password' : 'current-password'} /></label>
      <Button variant="gold" disabled={pending} type="submit"><LogIn />{pending ? 'Aguarde…' : signup ? 'Criar conta' : 'Entrar'}</Button>
    </form>
    {message && <p className="appointment-intro" role="status">{message}</p>}
    <div className="account-social">
      <Button className="google-auth" variant="outline" disabled={pending} onClick={() => social('google')}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuar com Google
      </Button>
      <Button variant="editorial" disabled={pending} onClick={() => social('lovable')}><LovableMark />Continuar com Lovable</Button>
    </div>
    <div className="account-actions">
      <Button variant="link" onClick={() => { setSignup(!signup); setMessage(''); }}>{signup ? 'Já tenho conta' : 'Criar uma conta'}</Button>
      <Button variant="link" asChild><Link to="/reset-password">Esqueci minha senha</Link></Button>
    </div>
  </div>;
}