import { createFileRoute } from "@tanstack/react-router";
import { Hero, ServicesSection, AboutSection, GallerySection, ContactSection, pageHead } from '@/components/barber-site';
export const Route = createFileRoute("/")({
  head: () => pageHead('Seu estilo começa aqui', 'BARBER CLUB: tradição, cortes masculinos e cuidado com a barba em uma experiência sofisticada. Barbearia fictícia.'),
  component: Index,
});
function Index() {
  return <><Hero /><ServicesSection /><AboutSection /><GallerySection /><ContactSection /></>;
}
