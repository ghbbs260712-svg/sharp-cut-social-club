import { createFileRoute } from '@tanstack/react-router';
import { PageIntro, ServicesSection, pageHead } from '@/components/barber-site';
export const Route = createFileRoute('/servicos')({ head: () => pageHead('Serviços', 'Corte masculino, barba completa e acabamento com a atenção do BARBER CLUB. Serviços de uma barbearia fictícia.'), component: Services });
function Services() { return <><PageIntro eyebrow="Técnica e personalidade" title="Serviços do clube" description="Um corte que combina com você. Uma barba bem cuidada. Os detalhes que fazem a diferença." /><ServicesSection full /></>; }