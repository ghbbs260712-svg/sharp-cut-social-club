import { createFileRoute } from "@tanstack/react-router";
import { Hero, ServicesSection, AboutSection, GallerySection, ContactSection, pageHead } from '@/components/barber-site';
import interior from '@/assets/barber-interior.asset.json';
export const Route = createFileRoute("/")({
  head: () => ({ meta: [...pageHead('Seu estilo começa aqui', 'BARBER CLUB: tradição, cortes masculinos e cuidado com a barba em uma experiência sofisticada. Barbearia fictícia.').meta, { property: 'og:image', content: interior.url }, { name: 'twitter:image', content: interior.url }] }),
  component: Index,
});
function Index() {
  return <><Hero /><ServicesSection /><AboutSection /><GallerySection /><ContactSection /></>;
}
