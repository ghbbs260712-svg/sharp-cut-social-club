import { useEffect, useState } from 'react';
import { Bell, CalendarDays, Check, CheckCircle2, Clock3, Eye, ListFilter, MessageCircle, Percent, Search, SlidersHorizontal, UserRound, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { appointmentStatusLabels, type ClientAppointment } from '@/lib/appointment-rules';
import { demoProfessionals, demoSlots } from '@/lib/demo-booking';
import { dashboardMetrics, demoCancellationPreview, filterDashboardAppointments, type DemoNotification } from '@/lib/demo-dashboard';
import { bookingServices } from '@/lib/service-catalog';

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
}

function Status({ appointment }: { appointment: ClientAppointment }) {
  return <span className={`owner-status status-${appointment.status}`}>{appointment.status === 'confirmed' ? <CheckCircle2 /> : <XCircle />}{appointmentStatusLabels[appointment.status]}</span>;
}

export function DemoOwnerDashboard({ appointments, notifications, markRead, dates, ownerDay, setOwnerDay, ownerProfessional, setOwnerProfessional, ownerService, setOwnerService }: {
  appointments: ClientAppointment[];
  notifications: DemoNotification[];
  markRead: (id: string) => void;
  dates: string[];
  ownerDay: string;
  setOwnerDay: (value: string) => void;
  ownerProfessional: string;
  setOwnerProfessional: (value: string) => void;
  ownerService: string;
  setOwnerService: (value: string) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [professional, setProfessional] = useState('');
  const [day, setDay] = useState('');
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const details = appointments.find((a) => a.id === detailsId);
  const detailNotification = notifications.find((n) => n.appointment.id === detailsId);
  const metrics = dashboardMetrics(appointments, now);
  const filtered = filterDashboardAppointments(appointments, { search, status, professional, day });
  const slots = demoSlots(appointments, ownerProfessional, ownerDay, ownerService, now);
  const free = slots.filter((s) => s.available).length;
  const unread = notifications.filter((n) => !n.read).length;
  const hasFilters = Boolean(search || status || professional || day);
  const indicators = [
    { label: 'Total de agendamentos', value: metrics.total, note: 'Todos os registros', icon: CalendarDays },
    { label: 'Agendamentos confirmados', value: metrics.confirmed, note: 'Inclui atendimentos passados', icon: CheckCircle2 },
    { label: 'Agendamentos cancelados', value: metrics.cancelled, note: 'Histórico preservado', icon: XCircle },
    { label: 'Próximos atendimentos', value: metrics.upcoming.length, note: 'Confirmados e futuros', icon: Clock3 },
    { label: 'Taxa de cancelamento', value: `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(metrics.cancellationRate)}%`, note: 'Cancelados / total', icon: Percent },
  ];

  return <div className="owner-dashboard">
    <header className="owner-heading">
      <div><span className="eyebrow">BARBER CLUB · Proprietário fictício</span><h3>Painel de Gestão</h3><p>Gerencie os agendamentos e acompanhe o movimento da barbearia</p></div>
      <span className="owner-demo-label"><span />Demonstração</span>
    </header>

    <div className="owner-metrics" aria-label="Indicadores gerais">{indicators.map(({ label, value, note, icon: Icon }) => <article className="owner-metric" key={label} aria-label={label}>
      <div className="owner-metric-top"><span>{label}</span><Icon /></div><strong>{value}</strong><small>{note}</small>
    </article>)}</div>

    <section className="owner-section" aria-labelledby="owner-appointments-title">
      <div className="owner-section-heading"><div><span className="owner-section-kicker"><ListFilter />Agenda e histórico</span><h4 id="owner-appointments-title">Gestão de agendamentos</h4></div><span className="owner-count" role="status">{filtered.length} de {appointments.length} registros</span></div>
      <div className="owner-filters">
        <label className="owner-search">Pesquisar cliente<div><Search /><input type="search" placeholder="Nome do cliente" value={search} onChange={(e) => setSearch(e.target.value)} /></div></label>
        <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Todos</option><option value="confirmed">Confirmados</option><option value="cancelled">Cancelados</option></select></label>
        <label>Profissional do agendamento<select value={professional} onChange={(e) => setProfessional(e.target.value)}><option value="">Todos os profissionais</option>{demoProfessionals.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label>Data do agendamento<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
        <Button variant="ghost" size="icon" title="Limpar filtros" aria-label="Limpar filtros" disabled={!hasFilters} onClick={() => { setSearch(''); setStatus(''); setProfessional(''); setDay(''); }}><SlidersHorizontal /></Button>
      </div>
      <div className="account-table-wrap owner-table-wrap"><table className="account-table owner-table"><caption className="sr-only">Agendamentos fictícios ordenados por data e horário</caption><thead><tr><th>Cliente</th><th>Serviço</th><th>Profissional</th><th>Data e horário</th><th>Status</th><th><span className="sr-only">Detalhes</span></th></tr></thead><tbody>{filtered.map((a) => <tr key={a.id}>
        <td><span className="owner-client"><span className="owner-initial">{a.clientName.slice(0, 1)}</span>{a.clientName}</span></td><td>{a.service}</td><td>{a.professional}</td><td><time dateTime={a.startsAt}>{dateLabel(a.startsAt)}</time></td><td><Status appointment={a} /></td><td><Button variant="ghost" size="icon" title={`Ver detalhes de ${a.clientName}`} aria-label={`Ver detalhes de ${a.clientName}`} onClick={() => setDetailsId(a.id)}><Eye /></Button></td>
      </tr>)}</tbody></table></div>
      {filtered.length === 0 && <div className="owner-empty"><Search /><p>Nenhum agendamento encontrado.</p>{hasFilters && <Button variant="link" onClick={() => { setSearch(''); setStatus(''); setProfessional(''); setDay(''); }}>Limpar filtros</Button>}</div>}
    </section>

    <section className="owner-section" aria-labelledby="owner-summary-title">
      <div className="owner-section-heading"><div><span className="owner-section-kicker"><CalendarDays />Movimento da barbearia</span><h4 id="owner-summary-title">Resumo da agenda</h4></div><span className="owner-count">{metrics.upcoming.length} próximos</span></div>
      <div className="owner-agenda-grid">
        <div className="owner-upcoming"><h5>Próximos agendamentos</h5>{metrics.upcoming.length === 0 ? <p className="owner-muted">Nenhum atendimento futuro confirmado.</p> : metrics.upcoming.map((a) => <div className="owner-upcoming-row" key={a.id}><span className="owner-timeline-icon"><Clock3 /></span><div><time dateTime={a.startsAt}>{dateLabel(a.startsAt)}</time><strong>{a.clientName} · {a.service}</strong><span><UserRound />{a.professional}</span></div><Button variant="ghost" size="icon" title={`Detalhes do atendimento de ${a.clientName}`} aria-label={`Detalhes do atendimento de ${a.clientName}`} onClick={() => setDetailsId(a.id)}><Eye /></Button></div>)}</div>
        <div className="owner-availability"><h5>Disponibilidade</h5><div className="owner-filters owner-agenda-filters">
          <label>Serviço na agenda<select value={ownerService} onChange={(e) => setOwnerService(e.target.value)}>{bookingServices.map((s) => <option key={s.name}>{s.name}</option>)}</select></label>
          <label>Profissional na agenda<select value={ownerProfessional} onChange={(e) => setOwnerProfessional(e.target.value)}>{demoProfessionals.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Data na agenda<select value={ownerDay} onChange={(e) => setOwnerDay(e.target.value)}>{dates.map((d) => <option key={d} value={d}>{d.split('-').reverse().join('/')}</option>)}</select></label>
        </div><div className="owner-slot-summary"><span><i className="owner-free-dot" />{free} disponíveis</span><span><i />{slots.length - free} ocupados</span></div>
        <div className="demo-slot-grid demo-owner-slots">{slots.map((slot) => <div key={slot.time} className={`demo-owner-slot ${slot.available ? 'is-available' : ''}`} aria-label={`${slot.time} — ${slot.available ? 'Disponível' : 'Ocupado'}`}><strong>{slot.time}</strong><small>{slot.available ? 'Disponível' : 'Ocupado'}</small></div>)}</div>
        {slots.length === 0 && <p className="owner-muted">Nenhum horário nesta data.</p>}</div>
      </div>
    </section>

    <section className="owner-section" aria-labelledby="owner-notifications-title">
      <div className="owner-section-heading"><div><span className="owner-section-kicker"><Bell />Central do proprietário</span><h4 id="owner-notifications-title">Notificações</h4></div><span className="owner-count" role="status">{unread} {unread === 1 ? 'nova' : 'novas'}</span></div>
      <p className="owner-muted">Simulação · Nenhuma mensagem real é enviada pelo WhatsApp.</p>
      {notifications.length === 0 ? <div className="owner-empty"><Bell /><p>Nenhum cancelamento nesta demonstração.</p></div> : <div className="owner-notifications">{notifications.map((n) => <article className={`demo-notification owner-notification ${n.read ? 'is-read' : ''}`} key={n.appointment.id}>
        <div className="owner-notification-heading"><span className="owner-notification-state">{n.read ? <Check /> : <Bell />}{n.read ? 'Lida' : 'Nova'} · Cancelamento</span><time dateTime={n.cancelledAt}>Cancelado em {dateLabel(n.cancelledAt)}</time></div>
        <h5>{n.appointment.clientName}</h5><p className="owner-muted">{n.appointment.service} · {n.appointment.professional}<br />Horário cancelado: {dateLabel(n.appointment.startsAt)}</p>
        <details className="owner-message-preview"><summary><MessageCircle />Prévia da mensagem WhatsApp</summary><pre>{demoCancellationPreview(n.appointment)}</pre></details>
        <Button variant="editorial" disabled={n.read} onClick={() => markRead(n.appointment.id)}><Check />{n.read ? 'Notificação lida' : 'Marcar como lida'}</Button>
      </article>)}</div>}
    </section>

    <Dialog open={Boolean(details)} onOpenChange={(open) => { if (!open) setDetailsId(null); }}><DialogContent className="cancellation-dialog demo-review"><DialogTitle>Detalhes do agendamento</DialogTitle><DialogDescription>Registro fictício · Demonstração</DialogDescription>{details && <><Status appointment={details} /><dl className="appointment-details"><div><dt>Cliente</dt><dd>{details.clientName}</dd></div><div><dt>Serviço</dt><dd>{details.service}</dd></div><div><dt>Profissional</dt><dd>{details.professional}</dd></div><div><dt>Data e horário</dt><dd>{dateLabel(details.startsAt)}</dd></div><div><dt>Preço fictício</dt><dd>{bookingServices.find((s) => s.name === details.service)?.price}</dd></div><div><dt>Duração</dt><dd>{bookingServices.find((s) => s.name === details.service)?.time}</dd></div>{detailNotification && <div><dt>Cancelamento registrado em</dt><dd>{dateLabel(detailNotification.cancelledAt)}</dd></div>}</dl></>}</DialogContent></Dialog>
  </div>;
}