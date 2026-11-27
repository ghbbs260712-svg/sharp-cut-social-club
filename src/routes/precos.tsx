import { createFileRoute } from '@tanstack/react-router';
import { PageIntro, PricesSection, pageHead } from '@/components/barber-site';
export const Route = createFileRoute('/precos')({ head: () => pageHead('Preços', 'Confira os valores fictícios de cortes, barba e acabamento no BARBER CLUB.'), component: Prices });
function Prices() { return <><PageIntro eyebrow="Cuidado sem surpresas" title="Invista no seu estilo" description="O mesmo compromisso com a qualidade, em cada serviço. Conheça nossos valores ilustrativos." /><PricesSection /></>; }