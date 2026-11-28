import { createFileRoute } from '@tanstack/react-router';
import { AppointmentManager } from '@/components/appointment-manager';
import { PageIntro, pageHead } from '@/components/barber-site';

export const Route = createFileRoute('/meus-agendamentos')({
  head: () => pageHead(
    'Meus Agendamentos',
    'Consulta protegida de agendamentos e solicitação de cancelamento no BARBER CLUB. Interface demonstrativa, sem dados reais.',
  ),
  component: MyAppointments,
});

function MyAppointments() {
  return (
    <>
      <PageIntro
        eyebrow="Área do cliente"
        title="Meus Agendamentos"
        description="Consulte seus horários e solicite cancelamentos com segurança. A consulta real será ativada após a configuração do armazenamento e da verificação do WhatsApp."
      />
      <AppointmentManager />
    </>
  );
}
