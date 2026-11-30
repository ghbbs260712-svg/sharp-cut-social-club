import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { LogOut, Save, Plus, CalendarDays, UserRound, Scissors, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAccountSession } from '@/components/account-session';
import { AccountAccess } from '@/components/account-access';
import { AppointmentList } from '@/components/appointment-manager';
import { getWorkspace, saveProfile, createShop, saveNotificationSettings, saveProfessional, addSlot, bookAppointment, cancelAppointment, linkBarber } from '@/lib/account.functions';
import { profileSchema, professionalSchema, slotSchema } from '@/lib/account-schemas';
import type { ClientAppointment } from '@/lib/appointment-rules';

const text = (form: FormData, key: string) => String(form.get(key) ?? '');
const dateLabel = (date: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(date));

export function AccountWorkspace() {
  const { user, loading } = useAccountSession();
  if (loading) return <p role="status" className="appointment-intro">Carregando sua conta…</p>;
  if (!user) return <AccountAccess />;
  return <SignedWorkspace userId={user.id} email={user.email ?? ''} />;
}

function SignedWorkspace({ userId, email }: { userId: string; email: string }) {
  const queryClient = useQueryClient();
  const load = useServerFn(getWorkspace);
  const profileFn = useServerFn(saveProfile);
  const shopFn = useServerFn(createShop);
  const settingsFn = useServerFn(saveNotificationSettings);
  const professionalFn = useServerFn(saveProfessional);
  const slotFn = useServerFn(addSlot);
  const bookFn = useServerFn(bookAppointment);
  const cancelFn = useServerFn(cancelAppointment);
  const linkFn = useServerFn(linkBarber);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [shopId, setShopId] = useState('');
  const [tab, setTab] = useState('appointments');
  const query = useQuery({ queryKey: ['account', userId], queryFn: () => load() });
  async function action(work: () => Promise<unknown>, success: string) {
    setBusy(true); setMessage('');
    try { await work(); await queryClient.invalidateQueries({ queryKey: ['account', userId] }); setMessage(success); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Não foi possível concluir. Confira os dados e tente novamente.'); }
    finally { setBusy(false); }
  }
  if (query.isPending) return <p role="status">Carregando seus dados…</p>;
  if (query.error || !query.data) return <div role="alert"><p>Não foi possível carregar sua conta.</p><Button variant="editorial" onClick={() => query.refetch()}>Tentar novamente</Button></div>;
  const data = query.data;
  const ownShops = data.shops.filter((shop) => data.roles.some((role) => role.shop_id === shop.id && role.role === 'owner'));
  const activeShop = ownShops.find((shop) => shop.id === shopId) ?? ownShops[0];
  const professionals = data.professionals.filter((p) => p.shop_id === activeShop?.id);
  const myAppointments: ClientAppointment[] = data.appointments.filter((a) => a.client_id === userId).map((a) => ({ id: a.id, clientName: a.client_name, service: a.service, professional: a.professional, startsAt: a.starts_at, status: a.status === 'cancelled' ? 'cancelled' : 'confirmed' }));
  const settings = data.settings.find((s) => s.shop_id === activeShop?.id);
  const customerIds = new Set(data.appointments.filter((a) => a.shop_id === activeShop?.id).map((a) => a.client_id));
  const customers = data.customers.filter((c) => customerIds.has(c.id));

  function saveMyProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = profileSchema.safeParse({ fullName: text(form, 'fullName'), whatsapp: text(form, 'whatsapp'), avatarUrl: text(form, 'avatarUrl'), preferences: text(form, 'preferences') });
    if (!parsed.success) { setMessage('Confira seu nome, WhatsApp e o endereço da foto (HTTPS).'); return; }
    void action(() => profileFn({ data: parsed.data }), 'Perfil salvo.');
  }

  return <div className="account-workspace">
    <div className="appointment-demo-heading">
      <div><span className="eyebrow">Conta protegida · {ownShops.length ? 'Proprietário' : data.roles.some((r) => r.role === 'barber') ? 'Profissional' : 'Cliente'}</span><h2>{data.profile?.full_name || 'Minha conta'}</h2><p className="appointment-intro">{email}</p></div>
      <Button variant="editorial" disabled={busy} onClick={() => action(() => supabase.auth.signOut().then(({ error }) => { if (error) throw error; }), '')}><LogOut />Sair da conta</Button>
    </div>
    {message && <p className="account-feedback" role="status">{message}</p>}
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="account-tabs">
        <TabsTrigger value="appointments"><CalendarDays />Meus horários</TabsTrigger>
        <TabsTrigger value="profile"><UserRound />Perfil</TabsTrigger>
        <TabsTrigger value="booking"><Plus />Novo horário</TabsTrigger>
        <TabsTrigger value="shop"><Building2 />Barbearia</TabsTrigger>
      </TabsList>
      <TabsContent value="appointments">
        <h3 className="account-section-title">Meus agendamentos</h3>
        {myAppointments.length ? <AppointmentList key={userId} appointments={myAppointments} onRequestCancellation={async (id) => { await cancelFn({ data: { id } }); await queryClient.invalidateQueries({ queryKey: ['account', userId] }); }} /> : <p className="appointment-intro">Você ainda não tem agendamentos nesta conta.</p>}
        {data.roles.some((r) => r.role === 'barber') && <div className="account-band"><h3 className="account-section-title">Agenda profissional</h3>{data.appointments.filter((a) => data.professionals.some((p) => p.user_id === userId && p.id === data.schedule.find((s) => s.id === a.slot_id)?.professional_id)).map((a) => <p key={a.id}>{a.client_name} · {a.service} · {dateLabel(a.starts_at)} · {a.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}</p>)}</div>}
      </TabsContent>
      <TabsContent value="profile">
        <h3 className="account-section-title">Meu perfil</h3>
        <form className="account-form" onSubmit={saveMyProfile} key={data.profile?.id ?? userId}>
          {data.profile?.avatar_url && <img className="account-avatar" src={data.profile.avatar_url} alt="Foto de perfil" />}
          <label>Nome completo<input name="fullName" defaultValue={data.profile?.full_name ?? ''} required minLength={2} maxLength={100} autoComplete="name" /></label>
          <label>WhatsApp<input name="whatsapp" type="tel" defaultValue={data.profile?.whatsapp ?? ''} required maxLength={20} autoComplete="tel" /></label>
          <label>Foto de perfil (opcional)<input name="avatarUrl" type="url" defaultValue={data.profile?.avatar_url ?? ''} placeholder="https://" /></label>
          <label>Preferências de serviços (opcional)<textarea name="preferences" defaultValue={data.profile?.service_preferences ?? ''} maxLength={300} /></label>
          <Button variant="gold" type="submit" disabled={busy}><Save />Salvar perfil</Button>
        </form>
      </TabsContent>
      <TabsContent value="booking">
        <h3 className="account-section-title">Horários disponíveis</h3>
        <p className="appointment-intro">Horários em Brasília. Complete seu perfil antes de reservar.</p>
        <form className="account-form" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); const service = text(f, 'service'); if (service !== 'Corte masculino' && service !== 'Barba completa' && service !== 'Acabamento') return; void action(() => bookFn({ data: { slotId: text(f, 'slot'), service } }), 'Agendamento confirmado. Confira em Meus horários.'); }}>
          <label>Serviço<select name="service"><option>Corte masculino</option><option>Barba completa</option><option>Acabamento</option></select></label>
          <label>Horário<select name="slot" required><option value="">Selecione um horário</option>{data.slots.map((s) => <option value={s.id} key={s.id}>{data.shops.find((shop) => shop.id === s.shop_id)?.name} · {data.professionals.find((p) => p.id === s.professional_id)?.name} · {dateLabel(s.starts_at)}</option>)}</select></label>
          {!data.slots.length && <p className="appointment-intro">Nenhum horário disponível no momento.</p>}
          <Button variant="gold" type="submit" disabled={busy || !data.slots.length}><CalendarDays />Reservar horário</Button>
        </form>
      </TabsContent>
      <TabsContent value="shop">
        {!activeShop ? <><h3 className="account-section-title">Minha barbearia</h3><p className="appointment-intro">Cadastre uma nova barbearia para gerenciar exclusivamente os dados dela.</p><form className="account-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void action(() => shopFn({ data: { name: text(f, 'name') } }), 'Barbearia criada. Você é o proprietário desta barbearia.'); }}><label>Nome da barbearia<input name="name" minLength={2} maxLength={100} required /></label><Button variant="gold" disabled={busy} type="submit"><Plus />Criar minha barbearia</Button></form></> : <>
          <label className="account-shop-select">Minha barbearia<select value={activeShop.id} onChange={(e) => setShopId(e.target.value)}>{ownShops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <div className="account-band"><h3 className="account-section-title">Notificações privadas</h3><form className="account-form" key={activeShop.id} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void action(() => settingsFn({ data: { shopId: activeShop.id, whatsapp: text(f, 'ownerWhatsapp') } }), 'WhatsApp privado salvo para esta barbearia. O envio automático ainda não está conectado.'); }}><label>WhatsApp do proprietário<input name="ownerWhatsapp" type="tel" required maxLength={20} defaultValue={settings?.owner_whatsapp ?? ''} /></label><Button variant="gold" type="submit" disabled={busy}><Save />Salvar WhatsApp privado</Button></form><p className="appointment-intro">Envio automático não conectado. É necessário WhatsApp Business oficial, modelo aprovado e confirmação de envio e entrega. O cancelamento não depende da notificação.</p></div>
          <div className="account-band"><h3 className="account-section-title">Profissionais</h3>
            {professionals.map((p) => <form className="account-form account-professional" key={p.id} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const parsed = professionalSchema.safeParse({ shopId: activeShop.id, id: p.id, name: text(f, 'name'), specialties: text(f, 'specialties'), avatarUrl: text(f, 'avatarUrl') }); if (!parsed.success) { setMessage('Confira o nome e o endereço da foto.'); return; } void action(() => professionalFn({ data: parsed.data }), 'Profissional atualizado.'); }}><label>Nome<input name="name" defaultValue={p.name} required minLength={2} /></label><label>Especialidades<input name="specialties" defaultValue={p.specialties} maxLength={300} /></label><label>Foto (opcional)<input name="avatarUrl" type="url" defaultValue={p.avatar_url ?? ''} placeholder="https://" /></label><Button variant="editorial" type="submit" disabled={busy}><Save />Salvar profissional</Button></form>)}
            <form className="account-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void action(() => professionalFn({ data: { shopId: activeShop.id, name: text(f, 'name'), specialties: text(f, 'specialties'), avatarUrl: text(f, 'avatarUrl') } }), 'Profissional adicionado.'); }}><label>Nome do novo profissional<input name="name" required minLength={2} maxLength={100} /></label><label>Especialidades<input name="specialties" maxLength={300} /></label><label>Foto (opcional)<input name="avatarUrl" type="url" placeholder="https://" /></label><Button variant="gold" type="submit" disabled={busy}><Scissors />Adicionar profissional</Button></form>
          </div>
          <div className="account-band"><h3 className="account-section-title">Acesso de profissionais</h3><p className="appointment-intro">Vincule a conta de um cliente já conhecido da sua barbearia ao profissional correspondente. Ele verá apenas a própria agenda.</p><form className="account-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void action(() => linkFn({ data: { professionalId: text(f, 'professional'), userId: text(f, 'user') } }), 'Acesso profissional vinculado.'); }}><label>Profissional<select name="professional" required><option value="">Selecione</option>{professionals.filter((p) => !p.user_id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Conta<select name="user" required><option value="">Selecione</option><option value={userId}>Minha conta</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}</select></label><Button variant="editorial" type="submit" disabled={busy}><UserRound />Vincular acesso profissional</Button></form></div>
          <div className="account-band"><h3 className="account-section-title">Disponibilidade</h3><p className="appointment-intro">Datas e horários abaixo em Brasília.</p><form className="account-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const start = new Date(text(f, 'start') + '-03:00'); const end = new Date(text(f, 'end') + '-03:00'); if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return; const parsed = slotSchema.safeParse({ shopId: activeShop.id, professionalId: text(f, 'professional'), startsAt: start.toISOString(), endsAt: end.toISOString() }); if (!parsed.success) { setMessage('Confira as datas e horários.'); return; } void action(() => slotFn({ data: parsed.data }), 'Horário disponível adicionado.'); }}><label>Profissional<select name="professional" required><option value="">Selecione</option>{professionals.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Início<input type="datetime-local" name="start" required /></label><label>Fim<input type="datetime-local" name="end" required /></label><Button variant="gold" type="submit" disabled={busy || !professionals.length}><Plus />Adicionar horário</Button></form></div>
          <div className="account-band"><h3 className="account-section-title">Agenda e histórico da barbearia</h3><div className="account-table-wrap"><table className="account-table"><thead><tr><th>Cliente</th><th>Serviço</th><th>Profissional</th><th>Horário</th><th>Status</th></tr></thead><tbody>{data.appointments.filter((a) => a.shop_id === activeShop.id).map((a) => <tr key={a.id}><td>{a.client_name}</td><td>{a.service}</td><td>{a.professional}</td><td>{dateLabel(a.starts_at)}</td><td>{a.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}</td></tr>)}</tbody></table></div></div>
          <div className="account-band"><h3 className="account-section-title">Clientes da barbearia</h3>{customers.length ? customers.map((c) => <p className="appointment-intro" key={c.id}>{c.full_name} · {c.whatsapp}</p>) : <p className="appointment-intro">Nenhum cliente vinculado ainda.</p>}</div>
          <div className="account-band"><h3 className="account-section-title">Avisos de cancelamento</h3>{data.notifications.filter((n) => n.shop_id === activeShop.id).map((n) => <div className="account-notification" key={n.id}><strong>Não enviado — integração não configurada</strong><p>{n.message}</p></div>)}</div>
        </>}
      </TabsContent>
    </Tabs>
  </div>;
}