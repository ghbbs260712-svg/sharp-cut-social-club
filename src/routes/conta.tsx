import { createFileRoute } from '@tanstack/react-router';
import { PageIntro, pageHead } from '@/components/barber-site';
import { AccountWorkspace } from '@/components/account-workspace';

export const Route = createFileRoute('/conta')({ head: () => pageHead('Minha conta', 'Perfil, agendamentos e gestão privada da sua barbearia no BARBER CLUB.'), component: AccountPage });
function AccountPage() {
  return <><PageIntro eyebrow="Área protegida" title="Minha conta" description="Seus dados, seus horários e o histórico da sua barbearia." /><section className="section appointments-section"><div className="site-container"><AccountWorkspace /></div></section></>;
}