import { createFileRoute } from '@tanstack/react-router';
import { AppointmentManager } from '@/components/appointment-manager';
import { PageIntro, pageHead } from '@/components/barber-site';

export const Route = createFileRoute('/meus-agendamentos')({
  head: () => pageHead(
    'Meus Agendamentos',
    'Consulte seus agendamentos com acesso protegido e cancele horários futuros diretamente no BARBER CLUB. Demonstração fictícia disponível.',
  ),
  component: MyAppointments,
});

function MyAppointments() {
  return (
    <>
      <PageIntro
        eyebrow="Área do cliente"
        title="Meus Agendamentos"
        description="Consulte seus horários e cancele com segurança, sem aguardar aprovação. Entre na sua conta ou experimente a demonstração com dados fictícios."
      />
      <AppointmentManager />
    </>
  );
}
