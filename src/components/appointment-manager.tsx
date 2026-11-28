import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Database,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  appointmentStatusLabels,
  canRequestCancellation,
  whatsappSchema,
  type ClientAppointment,
} from '@/lib/appointment-rules';

function formatAppointmentDate(startsAt: string) {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) return 'Data a confirmar';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

export function AppointmentList({
  appointments,
  onRequestCancellation,
}: {
  appointments: ClientAppointment[];
  onRequestCancellation: (appointmentId: string) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestedIds, setRequestedIds] = useState<Set<string>>(() => new Set());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const selected = appointments.find((appointment) => appointment.id === selectedId);

  const effectiveAppointment = (appointment: ClientAppointment): ClientAppointment =>
    requestedIds.has(appointment.id)
      ? { ...appointment, status: 'cancellation_requested' }
      : appointment;

  async function confirmCancellation() {
    if (!selected) return;
    const current = effectiveAppointment(selected);
    if (!canRequestCancellation(current)) {
      setError('Este agendamento não pode mais ser cancelado.');
      return;
    }

    setPending(true);
    setError('');
    setSuccess(false);
    try {
      await onRequestCancellation(selected.id);
      setRequestedIds((currentIds) => new Set(currentIds).add(selected.id));
      setSelectedId(null);
      setSuccess(true);
    } catch {
      setError('Não foi possível enviar a solicitação. O agendamento não foi alterado.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="appointment-results">
      {success && (
        <div className="appointment-success" role="status">
          <CheckCircle2 aria-hidden="true" />
          <span>A barbearia recebeu sua solicitação de cancelamento. O histórico foi preservado.</span>
        </div>
      )}
      <div className="appointment-records">
        {appointments.map((appointment) => {
          const current = effectiveAppointment(appointment);
          const allowed = canRequestCancellation(current);
          return (
            <article className="appointment-record" key={appointment.id}>
              <div className="appointment-record-header">
                <div>
                  <span className="appointment-record-label">Agendamento</span>
                  <h3>{appointment.service}</h3>
                </div>
                <span className={`appointment-status status-${current.status}`}>
                  {appointmentStatusLabels[current.status]}
                </span>
              </div>
              <dl className="appointment-details">
                <div><dt><UserRound />Cliente</dt><dd>{appointment.clientName}</dd></div>
                <div><dt><CalendarDays />Serviço</dt><dd>{appointment.service}</dd></div>
                <div><dt><ShieldCheck />Profissional</dt><dd>{appointment.professional}</dd></div>
                <div><dt><Clock3 />Data e horário</dt><dd>{formatAppointmentDate(appointment.startsAt)}</dd></div>
              </dl>
              <Button
                type="button"
                variant="editorial"
                disabled={!allowed}
                onClick={() => {
                  setSelectedId(appointment.id);
                  setError('');
                  setSuccess(false);
                }}
              >
                {current.status === 'confirmed' && allowed
                  ? 'Solicitar cancelamento'
                  : appointmentStatusLabels[current.status] === 'Confirmado'
                    ? 'Cancelamento indisponível'
                    : appointmentStatusLabels[current.status]}
              </Button>
            </article>
          );
        })}
      </div>

      <Dialog
        open={selected !== null && selected !== undefined}
        onOpenChange={(open) => {
          if (!open && !pending) setSelectedId(null);
        }}
      >
        <DialogContent className="cancellation-dialog">
          <DialogTitle>Confirmar cancelamento</DialogTitle>
          <DialogDescription>
            Tem certeza de que deseja cancelar este agendamento?
          </DialogDescription>
          {selected && (
            <p className="cancellation-summary">
              {selected.service} · {formatAppointmentDate(selected.startsAt)}
            </p>
          )}
          <p className="cancellation-history-note">
            O registro não será excluído. A solicitação será enviada à barbearia para análise.
          </p>
          {error && <p className="appointment-form-error" role="alert">{error}</p>}
          <DialogFooter className="gap-3 sm:space-x-0">
            <Button type="button" variant="editorial" disabled={pending} onClick={() => setSelectedId(null)}>
              Voltar
            </Button>
            <Button type="button" variant="gold" disabled={pending} onClick={confirmCancellation}>
              {pending ? 'Enviando solicitação…' : 'Confirmar cancelamento'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AppointmentManager() {
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState('');
  const [validSubmission, setValidSubmission] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = whatsappSchema.safeParse(whatsapp);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Informe um WhatsApp válido.');
      setValidSubmission(false);
      return;
    }
    setError('');
    setValidSubmission(true);
  }

  return (
    <section className="section appointments-section" aria-labelledby="appointment-lookup-title">
      <div className="site-container appointments-layout">
        <div className="appointment-lookup">
          <div className="appointment-panel-heading">
            <span className="appointment-panel-icon"><LockKeyhole /></span>
            <div>
              <span className="appointment-record-label">Área do cliente</span>
              <h2 id="appointment-lookup-title">Consulte com segurança</h2>
            </div>
          </div>
          <p className="appointment-intro">
            Informe o mesmo WhatsApp utilizado no agendamento. A consulta real exigirá uma confirmação de identidade antes de exibir qualquer dado.
          </p>
          <form className="appointment-form" onSubmit={handleSubmit} noValidate>
            <div className="appointment-field">
              <label htmlFor="appointment-whatsapp">WhatsApp utilizado no agendamento</label>
              <input
                id="appointment-whatsapp"
                className="appointment-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                placeholder="(DDD) 9 9999-9999"
                value={whatsapp}
                aria-invalid={error !== ''}
                aria-describedby="appointment-whatsapp-help appointment-whatsapp-error"
                onChange={(event) => {
                  setWhatsapp(event.target.value);
                  setError('');
                  setValidSubmission(false);
                }}
              />
              <small id="appointment-whatsapp-help">Inclua o DDD. Não informe o número de outra pessoa.</small>
              {error && <p id="appointment-whatsapp-error" className="appointment-form-error" role="alert">{error}</p>}
            </div>
            <Button type="submit" variant="gold"><CalendarDays />Consultar agendamentos</Button>
          </form>
          {validSubmission && (
            <div className="appointment-unavailable" role="status">
              <Database aria-hidden="true" />
              <div>
                <strong>Consulta ainda não ativada</strong>
                <p>Nenhum dado foi buscado, enviado ou alterado. É necessário conectar o armazenamento e a verificação de identidade para realizar a consulta.</p>
              </div>
            </div>
          )}
          <div className="appointment-privacy">
            <ShieldCheck aria-hidden="true" />
            <p>Nesta versão, o número digitado não é enviado nem armazenado.</p>
          </div>
        </div>

        <aside className="appointment-setup" aria-labelledby="setup-title">
          <div className="eyebrow">Configuração necessária</div>
          <h2 id="setup-title">Pronto para a ativação real</h2>
          <p>Para proteger os clientes e processar solicitações, ainda é preciso configurar:</p>
          <ol className="setup-list">
            <li><span>01</span><div><strong>Lovable Cloud</strong><p>Banco de dados para agendamentos, status e histórico, com acesso restrito no servidor.</p></div></li>
            <li><span>02</span><div><strong>Verificação do WhatsApp</strong><p>Provedor de mensagens para enviar um código temporário e confirmar a posse do número antes da consulta.</p></div></li>
            <li><span>03</span><div><strong>Cancelamento protegido</strong><p>Validação da identidade e do horário no servidor, mantendo o registro com o status “Cancelamento solicitado”.</p></div></li>
          </ol>
        </aside>

        <div className="appointment-flow" aria-label="Como funcionará a área de agendamentos">
          <div><LockKeyhole /><strong>Confirme sua identidade</strong><p>O acesso será liberado somente após a verificação do WhatsApp.</p></div>
          <div><CalendarDays /><strong>Veja seus horários</strong><p>Cliente, serviço, profissional, data e horário em cada agendamento.</p></div>
          <div><CheckCircle2 /><strong>Solicite o cancelamento</strong><p>Horários futuros poderão ser cancelados mediante confirmação, sem apagar o histórico.</p></div>
        </div>
      </div>
    </section>
  );
}
