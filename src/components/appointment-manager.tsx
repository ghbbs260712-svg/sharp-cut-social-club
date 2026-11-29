import { useRef, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Database,
  LockKeyhole,
  Play,
  ShieldCheck,
  UserRound,
  X,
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
import { createDemoAppointments } from '@/lib/demo-appointments';
import { cancellationMessage } from '@/lib/cancellation-message';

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
  demo = false,
}: {
  appointments: ClientAppointment[];
  onRequestCancellation: (appointmentId: string) => Promise<void>;
  demo?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestedIds, setRequestedIds] = useState<Set<string>>(() => new Set());
  const [pending, setPending] = useState(false);
  const cancelling = useRef(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [cancelledExample, setCancelledExample] = useState<ClientAppointment | null>(null);
  const selected = appointments.find((appointment) => appointment.id === selectedId);

  const effectiveAppointment = (appointment: ClientAppointment): ClientAppointment =>
    requestedIds.has(appointment.id)
      ? { ...appointment, status: 'cancelled' }
      : appointment;

  async function confirmCancellation() {
    if (!selected || cancelling.current) return;
    const current = effectiveAppointment(selected);
    if (!canRequestCancellation(current)) {
      setError('Este agendamento não pode mais ser cancelado.');
      return;
    }

    cancelling.current = true;
    setPending(true);
    setError('');
    setSuccess(false);
    try {
      await onRequestCancellation(selected.id);
      setRequestedIds((currentIds) => new Set(currentIds).add(selected.id));
      setSelectedId(null);
      setSuccess(true);
      if (demo) setCancelledExample({ ...selected, status: 'cancelled' });
    } catch {
      setError('Não foi possível cancelar. O agendamento não foi alterado.');
    } finally {
      setPending(false);
      cancelling.current = false;
    }
  }

  return (
    <div className="appointment-results">
      {success && (
        <div className="appointment-success" role="status">
          <CheckCircle2 aria-hidden="true" />
          <span>{demo
            ? 'Demonstração: agendamento cancelado imediatamente e horário fictício liberado. O histórico foi preservado. Nenhuma mensagem real foi enviada.'
            : 'Agendamento cancelado. O horário está disponível novamente e o histórico foi preservado. O aviso ao proprietário não foi enviado: integração WhatsApp não configurada.'}</span>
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
                  <span className="appointment-record-label">{demo ? 'Agendamento fictício' : 'Agendamento'}</span>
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
                disabled={!allowed || pending}
                onClick={() => {
                  setSelectedId(appointment.id);
                  setError('');
                  setSuccess(false);
                }}
              >
                {current.status === 'confirmed' && allowed
                  ? 'Cancelar agendamento'
                  : appointmentStatusLabels[current.status] === 'Confirmado'
                    ? 'Cancelamento indisponível'
                    : appointmentStatusLabels[current.status]}
              </Button>
            </article>
          );
        })}
      </div>
      {demo && cancelledExample && (
        <div className="account-band" aria-label="Notificação simulada">
          <span className="eyebrow">Simulação · Não enviada</span>
          <h3 className="account-section-title">Aviso ao proprietário</h3>
          <p className="appointment-intro">Prévia fictícia da notificação automática. Nenhum número foi utilizado.</p>
          <pre className="account-notification">{cancellationMessage(cancelledExample)}</pre>
        </div>
      )}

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
            {demo
              ? 'Modo demonstração: cancelamento imediato do exemplo e liberação do horário fictício. O aviso será apenas uma simulação, sem envio real.'
              : 'O cancelamento é imediato, sem aprovação do barbeiro. O horário será liberado e o registro permanecerá no histórico.'}
          </p>
          {error && <p className="appointment-form-error" role="alert">{error}</p>}
          <DialogFooter className="gap-3 sm:space-x-0">
            <Button type="button" variant="editorial" disabled={pending} onClick={() => setSelectedId(null)}>
              Voltar
            </Button>
            <Button type="button" variant="gold" disabled={pending} onClick={confirmCancellation}>
              {pending ? 'Cancelando…' : 'Confirmar cancelamento'}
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
  const [demoAppointments, setDemoAppointments] = useState<ClientAppointment[] | null>(null);

  function startDemo() {
    setWhatsapp('');
    setError('');
    setValidSubmission(false);
    setDemoAppointments(createDemoAppointments());
  }

  if (demoAppointments) {
    return (
      <section className="section appointments-section" aria-labelledby="appointment-demo-title">
        <div className="site-container">
          <div className="appointment-demo-heading">
            <div>
              <span className="eyebrow">Modo demonstração · Dados fictícios</span>
              <h2 id="appointment-demo-title">Agendamentos de exemplo</h2>
              <p className="appointment-intro">Todos os nomes, profissionais e horários são fictícios. Nenhum telefone é necessário, nenhuma solicitação é enviada e os exemplos não são salvos nem misturados a agendamentos reais.</p>
            </div>
            <Button type="button" variant="editorial" onClick={() => setDemoAppointments(null)}>
              <X />Sair da demonstração
            </Button>
          </div>
          <AppointmentList
            demo
            appointments={demoAppointments}
            onRequestCancellation={async (id) => {
              setDemoAppointments((current) => current?.map((appointment) =>
                appointment.id === id && canRequestCancellation(appointment)
                  ? { ...appointment, status: 'cancelled' }
                  : appointment,
              ) ?? null);
            }}
          />
          {demoAppointments.some((a) => a.status === 'cancelled') && <div className="account-band"><h3 className="account-section-title">Horários liberados · Demonstração</h3>{demoAppointments.filter((a) => a.status === 'cancelled').map((a) => <p className="appointment-intro" key={a.id}>{a.professional} · {formatAppointmentDate(a.startsAt)} · Disponível novamente (fictício)</p>)}</div>}
        </div>
      </section>
    );
  }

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
            Entre na sua conta para consultar seus próprios horários e cancelar diretamente, sem aprovação do barbeiro. Consultar somente pelo número não dá acesso aos dados.
          </p>
          <div className="appointment-demo-entry"><Button variant="gold" asChild><Link to="/conta"><LockKeyhole />Acessar minha conta</Link></Button></div>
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
          <div className="appointment-demo-entry">
            <Button type="button" variant="editorial" onClick={startDemo}>
              <Play />Testar demonstração
            </Button>
            <p>Agendamentos fictícios, sem informar telefone ou enviar solicitações reais.</p>
          </div>
          {validSubmission && (
            <div className="appointment-unavailable" role="status">
              <Database aria-hidden="true" />
              <div>
                <strong>Entre na sua conta para consultar</strong>
                <p>Nenhum dado foi buscado, enviado ou alterado. O número sozinho não comprova identidade; acesse sua conta para consultar seus agendamentos.</p>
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
          <h2 id="setup-title">Conta e notificações</h2>
          <p>O cancelamento direto é independente do envio do aviso ao proprietário:</p>
          <ol className="setup-list">
            <li><span>01</span><div><strong>Acesso protegido</strong><p>Entre na sua conta para ver somente seus dados e agendamentos.</p></div></li>
            <li><span>02</span><div><strong>Cancelamento imediato</strong><p>Confirme o cancelamento de um horário futuro. O status muda para “Cancelado” e o horário é liberado, sem apagar o histórico.</p></div></li>
            <li><span>03</span><div><strong>WhatsApp oficial pendente</strong><p>O proprietário configura seu número privadamente por barbearia. O aviso automático exige conexão oficial, modelo aprovado e confirmação de envio e entrega.</p></div></li>
          </ol>
        </aside>

        <div className="appointment-flow" aria-label="Como funcionará a área de agendamentos">
          <div><LockKeyhole /><strong>Entre na sua conta</strong><p>O acesso aos agendamentos é restrito ao próprio cliente.</p></div>
          <div><CalendarDays /><strong>Veja seus horários</strong><p>Cliente, serviço, profissional, data e horário em cada agendamento.</p></div>
          <div><CheckCircle2 /><strong>Cancele diretamente</strong><p>Horários futuros são liberados após confirmação, sem aprovação e sem apagar o histórico.</p></div>
        </div>
      </div>
    </section>
  );
}
