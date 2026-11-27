import { createFileRoute } from '@tanstack/react-router';
import { PageIntro, GallerySection, pageHead } from '@/components/barber-site';
export const Route = createFileRoute('/galeria')({ head: () => pageHead('Galeria', 'Conheça o ambiente e os rituais de cuidado do BARBER CLUB em fotografias exclusivas e ilustrativas.'), component: Gallery });
function Gallery() { return <><PageIntro eyebrow="O clube em imagens" title="A atmosfera BARBER CLUB" description="Ambiente acolhedor, técnica e cuidado. Um olhar mais próximo de tudo o que inspira o nosso estilo." /><GallerySection /></>; }