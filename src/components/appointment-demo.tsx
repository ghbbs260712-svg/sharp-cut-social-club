import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CalendarDays, CheckCircle2, LayoutDashboard, Scissors, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { appointmentStatusLabels, type ClientAppointment } from '@/lib/appointment-rules';
import { createDemoAppointments } from '@/lib/demo-appointments';
import { bookingServices } from '@/lib/service-catalog';
import { bookDemoAppointment, cancelDemoAppointment, demoDates, demoNames, demoProfessionals, demoSlots, demoWhatsapp } from '@/lib/demo-booking';
import { cancellationMessage } from '@/lib/cancellation-message';

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'long', timeStyle: 'short' }).format(new Date(value));
}

function ReservationDetails({ appointment }: { appointment: ClientAppointment }) {
  const service = bookingServices.find((s) => s.name === appointment.service);
  return <dl className="appointment-details">
    <div><dt>Nome fictício</dt><dd>{appointment.clientName}</dd></div>
    <div><dt>WhatsApp de demonstração</dt><dd>{demoWhatsapp}</dd></div>
    <div><dt>Serviço e preço fictício</dt><dd>{appointment.service} · {service?.price} · {service?.time}</dd></div>
    <div><dt>Profissional fictício</dt><dd>{appointment.professional}</dd></div>
    <div><dt>Data e horário</dt><dd>{dateLabel(appointment.startsAt)}</dd></div>
    <div><dt>Status</dt><dd>{appointmentStatusLabels[appointment.status]}</dd></div>
  </dl>;
}

export function AppointmentDemo({ onExit, renderAppointments }: {
  onExit: () => void;
  renderAppointments: (appointments: ClientAppointment[], cancel: (id: string) => Promise<void>) => ReactNode;
}) {
  const [appointments, setAppointments] = useState(createDemoAppointments);
  const records = useRef(appointments);
  const [dates] = useState(demoDates);
  const [tab, setTab] = useState('appointments');
  const [service, setService] = useState('Corte masculino');
  const [professional, setProfessional] = useState(demoProfessionals[0] ?? '');
  const [day, setDay] = useState(dates[0] ?? '');
  const [time, setTime] = useState('');
  const [clientName, setClientName] = useState(demoNames[0] ?? '');
  const [review, setReview] = useState(false);
  const [success, setSuccess] = useState<ClientAppointment | null>(null);
  const [error, setError] = useState('');
  const [ownerDay, setOwnerDay] = useState(dates[0] ?? '');
  const [ownerProfessional, setOwnerProfessional] = useState(demoProfessionals[0] ?? '');
  const [ownerService, setOwnerService] = useState('Corte masculino');
  const confirming = useRef(false);
  const slots = demoSlots(appointments, professional, day, service);
  const selectedService = bookingServices.find((s) => s.name === service);
  const selectedSlot = slots.find((slot) => slot.time === time && slot.available);
  const preview: ClientAppointment | null = selectedSlot ? { id: 'demo-preview', clientName, service, professional, startsAt: selectedSlot.startsAt, status: 'confirmed' } : null;
  const ownerSlots = demoSlots(appointments, ownerProfessional, ownerDay, ownerService);
  const notifications = appointments.filter((a) => a.status === 'cancelled');

  function updateRecords(next: ClientAppointment[]) {
    records.current = next;
    setAppointments(next);
  }

  async function cancel(id: string) {
    updateRecords(cancelDemoAppointment(records.current, id));
  }

  function reviewBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!selectedSlot) { setError('Escolha um horário disponível.'); return; }
    setReview(true);
  }

  function confirmBooking() {
    if (confirming.current) return;
    confirming.current = true;
    try {
      const next = bookDemoAppointment(records.current, { service, professional, day, time, clientName });
      const created = next[0];
      if (!created) return;
      updateRecords(next);
      setSuccess(created);
      setReview(false);
      setTime('');
      setOwnerDay(day);
      setOwnerProfessional(professional);
      setOwnerService(service);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível confirmar o exemplo.');
      setReview(false);
    } finally { confirming.current = false; }
  }

  const currentSuccess = appointments.find((a) => a.id === success?.id);

  return <section className="section appointments-section" aria-labelledby="appointment-demo-title">
    <div className="site-container">
      <div className="appointment-demo-heading">
        <div><span className="eyebrow">Modo demonstração · Dados fictícios</span><h2 id="appointment-demo-title">Agendamentos de exemplo</h2><p className="appointment-intro">Reservas fictícias, sem conta ou telefone real. Nenhuma mensagem é enviada e nenhum dado real é alterado. Os exemplos são descartados ao sair.</p></div>
        <Button variant="editorial" onClick={onExit}><X />Sair da demonstração</Button>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="account-tabs demo-tabs" aria-label="Áreas da demonstração">
          <TabsTrigger value="booking"><Scissors />Agendar fictício</TabsTrigger>
          <TabsTrigger value="appointments"><CalendarDays />Meus Agendamentos</TabsTrigger>
          <TabsTrigger value="owner"><LayoutDashboard />Painel do proprietário</TabsTrigger>
        </TabsList>
        <TabsContent value="booking">
          {currentSuccess ? <div className="demo-booking-success">
            <div className="appointment-success" role="status"><CheckCircle2 /><span>Agendamento fictício confirmado. Nenhuma reserva ou mensagem real foi criada.</span></div>
            <h3 className="account-section-title">Sua reserva · Demonstração</h3>
            <ReservationDetails appointment={currentSuccess} />
            <div className="account-actions"><Button variant="gold" onClick={() => setTab('appointments')}><CalendarDays />Ver em Meus Agendamentos</Button><Button variant="editorial" onClick={() => { setSuccess(null); setError(''); }}>Novo agendamento fictício</Button></div>
          </div> : <>
            <h3 className="account-section-title">Agendamento fictício</h3>
            <form className="account-form demo-booking-form" onSubmit={reviewBooking}>
              <label>Serviço<select value={service} onChange={(e) => { setService(e.target.value); setTime(''); setError(''); }}>{bookingServices.map((s) => <option key={s.name} value={s.name}>{s.name} · {s.price}</option>)}</select></label>
              <label>Profissional<select value={professional} onChange={(e) => { setProfessional(e.target.value); setTime(''); }}>{demoProfessionals.map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Data<select value={day} onChange={(e) => { setDay(e.target.value); setTime(''); }}>{dates.map((d) => <option key={d} value={d}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'America/Sao_Paulo' }).format(new Date(`${d}T12:00:00Z`))}</option>)}</select></label>
              <div className="demo-service-price"><span>Preço fictício</span><strong>{selectedService?.price}</strong><span>{selectedService?.time}</span></div>
              <fieldset className="demo-slot-field"><legend>Horários disponíveis · Demonstração</legend><div className="demo-slot-grid">{slots.map((slot) => <Button key={slot.time} type="button" variant="editorial" disabled={!slot.available} aria-pressed={time === slot.time} aria-label={`${slot.time} — ${slot.available ? 'Disponível' : 'Ocupado'}`} onClick={() => { setTime(slot.time); setError(''); }}>{slot.time}<small>{slot.available ? 'Disponível' : 'Ocupado'}</small></Button>)}</div>{slots.length === 0 && <p className="appointment-intro">Nenhum horário disponível nesta data.</p>}</fieldset>
              <label>Nome fictício<select value={clientName} onChange={(e) => setClientName(e.target.value)}>{demoNames.map((name) => <option key={name}>{name}</option>)}</select></label>
              <label>WhatsApp de demonstração<input readOnly value={demoWhatsapp} aria-describedby="demo-phone-note" /><small id="demo-phone-note" className="text-muted-foreground">Número inválido e fictício · Nenhum telefone real é utilizado.</small></label>
              {error && <p className="appointment-form-error" role="alert">{error}</p>}
              <Button type="submit" variant="gold" disabled={!selectedSlot}>Revisar agendamento fictício</Button>
            </form>
          </>}
        </TabsContent>
        <TabsContent value="appointments">
          {renderAppointments(appointments, cancel)}
          {notifications.length > 0 && <div className="account-band"><h3 className="account-section-title">Horários liberados · Demonstração</h3>{notifications.map((a) => <p className="appointment-intro" key={a.id}>{a.professional} · {dateLabel(a.startsAt)} · {demoSlots(appointments, a.professional, a.startsAt.slice(0, 10), a.service).some((slot) => slot.startsAt === a.startsAt && slot.available) ? 'Disponível novamente (fictício)' : 'Ocupado novamente (fictício)'}</p>)}</div>}
        </TabsContent>
        <TabsContent value="owner">
          <span className="eyebrow">Proprietário fictício · Demonstração</span><h3 className="account-section-title">Agenda da barbearia</h3>
          <div className="demo-summary"><div><strong>{appointments.filter((a) => a.status === 'confirmed').length}</strong><span>Confirmados</span></div><div><strong>{notifications.length}</strong><span>Cancelados · Histórico preservado</span></div></div>
          <div className="account-table-wrap"><table className="account-table"><caption className="sr-only">Agendamentos fictícios e histórico de cancelamentos</caption><thead><tr><th>Cliente fictício</th><th>Serviço</th><th>Profissional</th><th>Data e horário</th><th>Status</th></tr></thead><tbody>{appointments.map((a) => <tr key={a.id}><td>{a.clientName}</td><td>{a.service}</td><td>{a.professional}</td><td>{dateLabel(a.startsAt)}</td><td>{appointmentStatusLabels[a.status]}</td></tr>)}</tbody></table></div>
          <div className="account-band"><h3 className="account-section-title">Disponibilidade · Demonstração</h3><div className="account-form demo-owner-filters">
            <label>Serviço na agenda<select value={ownerService} onChange={(e) => setOwnerService(e.target.value)}>{bookingServices.map((s) => <option key={s.name}>{s.name}</option>)}</select></label>
            <label>Profissional na agenda<select value={ownerProfessional} onChange={(e) => setOwnerProfessional(e.target.value)}>{demoProfessionals.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Data na agenda<select value={ownerDay} onChange={(e) => setOwnerDay(e.target.value)}>{dates.map((d) => <option key={d} value={d}>{d.split('-').reverse().join('/')}</option>)}</select></label>
          </div><div className="demo-slot-grid demo-owner-slots">{ownerSlots.map((slot) => <div key={slot.time} className={`demo-owner-slot ${slot.available ? 'is-available' : ''}`} aria-label={`${slot.time} — ${slot.available ? 'Disponível' : 'Ocupado'}`}><strong>{slot.time}</strong><small>{slot.available ? 'Disponível' : 'Ocupado'}</small></div>)}</div></div>
          <div className="account-band" aria-label="Notificações simuladas"><h3 className="account-section-title">Notificações ao proprietário</h3>{notifications.length === 0 ? <p className="appointment-intro">Nenhum cancelamento fictício nesta demonstração.</p> : notifications.map((a) => <article className="demo-notification" key={a.id}><span className="eyebrow">Notificação simulada com sucesso</span><p className="appointment-intro">Demonstração · Nenhuma mensagem real foi enviada.</p><pre className="account-notification">{cancellationMessage(a)}</pre></article>)}</div>
        </TabsContent>
      </Tabs>
      <Dialog open={review} onOpenChange={setReview}><DialogContent className="cancellation-dialog demo-review"><DialogTitle>Revisar agendamento fictício</DialogTitle><DialogDescription>Demonstração · Nenhuma reserva real ou mensagem pelo WhatsApp.</DialogDescription>{preview && <ReservationDetails appointment={preview} />}<DialogFooter className="gap-3"><Button variant="editorial" onClick={() => setReview(false)}>Voltar</Button><Button variant="gold" onClick={confirmBooking}>Confirmar agendamento fictício</Button></DialogFooter></DialogContent></Dialog>
    </div>
  </section>;
}