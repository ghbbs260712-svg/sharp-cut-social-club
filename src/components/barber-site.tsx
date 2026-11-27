import { Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowDown, Scissors, Menu, X, CalendarDays, Award, Sparkles, ShieldCheck, MapPin, Phone, Mail, Clock, CheckCircle2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import interior from '@/assets/barber-interior.asset.json';
import cut from '@/assets/barber-cut.asset.json';
import beard from '@/assets/barber-beard.asset.json';

export const photos = [
  { src: interior.url, title: 'O nosso espaço', alt: 'Ambiente sofisticado com cadeiras de couro preto e espelhos iluminados' },
  { src: cut.url, title: 'Precisão em cada corte', alt: 'Barbeiro realizando um corte masculino com tesoura e pente' },
  { src: beard.url, title: 'Cuidado em cada detalhe', alt: 'Acabamento de barba com navalha em uma cadeira de barbearia' },
];
export const services = [
  { name: 'Corte masculino', description: 'Do clássico ao contemporâneo. Um corte que respeita sua personalidade e valoriza seu estilo.', price: 'R$ 65', time: '40 min', image: cut.url, icon: Scissors },
  { name: 'Barba completa', description: 'Alinhamento, toalha quente e navalha. O ritual de cuidado que a sua barba merece.', price: 'R$ 45', time: '30 min', image: beard.url, icon: Sparkles },
  { name: 'Acabamento', description: 'Contornos precisos e atenção aos detalhes. O toque final para manter o visual impecável.', price: 'R$ 25', time: '15 min', image: interior.url, icon: ShieldCheck },
];
const navigation = [
  { to: '/', label: 'Início' }, { to: '/servicos', label: 'Serviços' }, { to: '/precos', label: 'Preços' },
  { to: '/galeria', label: 'Galeria' }, { to: '/sobre', label: 'Sobre' }, { to: '/contato', label: 'Contato' },
] as const;

export function Brand() {
  return <Link to="/" className="brand" aria-label="BARBER CLUB — Início"><span className="brand-icon"><Scissors size={23} strokeWidth={1.4} /></span><div><div className="brand-name">BARBER <span>CLUB</span></div><div className="brand-caption">Barbearia · Estilo · Tradição</div></div></Link>;
}

export function BookingButton({ label = 'Agende seu horário', service = 'Corte masculino' }: { label?: string; service?: string }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<{ name: string; service: string; date: string; time: string } | null>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult({ name: String(data.get('name')), service: String(data.get('service')), date: String(data.get('date')), time: String(data.get('time')) });
  }
  return <><Button variant="gold" onClick={() => { setResult(null); setOpen(true); }}><CalendarDays />{label}<ArrowRight /></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle className="font-display text-3xl uppercase">{result ? 'Seu estilo, seu horário' : 'Agende seu horário'}</DialogTitle><DialogDescription>BARBER CLUB é uma barbearia fictícia. Este agendamento é demonstrativo e não cria uma reserva real.</DialogDescription>{result ? <div className="booking-result"><CheckCircle2 /><h3 className="font-display text-2xl">Tudo pronto, {result.name}.</h3><p>{result.service}<br />{result.date.split('-').reverse().join('/')} às {result.time}<br />Simulação concluída. Nenhuma reserva foi enviada.</p><Button variant="gold" onClick={() => setOpen(false)}>Concluir <ArrowRight /></Button></div> : <form className="booking-form" onSubmit={submit}><label>Seu nome<input name="name" placeholder="Como podemos chamar você?" autoComplete="given-name" required maxLength={60} /></label><label>Serviço<select name="service" defaultValue={service}>{services.map(item => <option key={item.name}>{item.name}</option>)}<option>Corte + barba</option></select></label><div className="form-grid"><label>Data<input name="date" type="date" required /></label><label>Horário<select name="time" defaultValue="10:00">{['09:00','10:00','11:00','14:00','15:00','16:00','17:00'].map(time => <option key={time}>{time}</option>)}</select></label></div><Button variant="gold" type="submit">Simular agendamento <ArrowRight /></Button></form>}</DialogContent></Dialog></>;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <header className="site-header"><div className="site-container header-inner"><Brand /><nav className="desktop-nav" aria-label="Navegação principal">{navigation.map(item => <Link key={item.to} to={item.to} activeOptions={{ exact: true }} className="nav-link">{item.label}</Link>)}</nav><div className="header-booking"><BookingButton label="Agendar horário" /></div><Button variant="ghost" size="icon" className="mobile-trigger" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button></div>{menuOpen && <nav className="mobile-nav" aria-label="Navegação móvel">{navigation.map(item => <Link key={item.to} to={item.to} className="nav-link" onClick={() => setMenuOpen(false)}>{item.label}</Link>)}<BookingButton /></nav>}</header>;
}

export function Hero() {
  return <><section className="hero"><img src={interior.url} alt={photos[0]?.alt} className="hero-image" fetchPriority="high" /><div className="site-container hero-content"><div className="eyebrow">Mais que um corte. Uma experiência.</div><h1>Seu estilo<br />começa <span>aqui.</span></h1><p className="hero-copy">Tradição no cuidado. Atitude no estilo.<br />Um espaço feito para quem valoriza os detalhes<br className="hidden sm:block" /> e não abre mão de ser quem é.</p><div className="hero-actions"><BookingButton /><Button variant="editorial" asChild><Link to="/servicos">Conheça os serviços <ArrowRight /></Link></Button></div><div className="hero-signature"><ShieldCheck size={14} /> Excelência em cada detalhe. Do início ao acabamento.</div></div><div className="hero-bottom"><div className="site-container"><a href="#nossos-servicos">Descubra o BARBER CLUB <ArrowDown size={14} /></a><span>Estilo é pessoal. O cuidado também.</span></div></div></section><div className="promise-strip"><div className="site-container promise-inner"><div className="promise"><Scissors /><div><strong>Profissionais especializados</strong><small>Técnica, precisão e personalidade</small></div></div><div className="promise"><Award /><div><strong>Experiência premium</strong><small>Cuidado que vai além do corte</small></div></div><div className="promise"><Sparkles /><div><strong>Seu momento de cuidado</strong><small>Conforto em cada detalhe</small></div></div></div></div></>;
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>{description && <p>{description}</p>}</div>;
}

export function ServicesSection({ full = false }: { full?: boolean }) {
  return <section className="section" id="nossos-servicos"><div className="site-container"><SectionHeading eyebrow="O que fazemos de melhor" title="Estilo em cada detalhe" description="Técnica apurada, produtos selecionados e um atendimento que é só seu." /><div className="service-grid">{services.map((service, index) => <article className="service-card" key={service.name}><img className="service-image" src={service.image} alt={service.name === 'Acabamento' ? 'Cadeiras e ambiente do BARBER CLUB' : service.name === 'Barba completa' ? photos[2]?.alt : photos[1]?.alt} loading="lazy" /><div className="service-body"><div className="service-top"><service.icon /><span className="service-number">0{index + 1}</span></div><h3>{service.name}</h3><p>{service.description}</p><div className="service-footer"><span>{service.time}</span><strong>{service.price}</strong></div>{full && <div className="mt-5"><BookingButton label="Escolher serviço" service={service.name} /></div>}</div></article>)}</div>{!full && <div className="section-link"><Button variant="link" asChild><Link to="/precos">Confira todos os preços <ArrowRight /></Link></Button></div>}</div></section>;
}

export function AboutSection({ full = false }: { full?: boolean }) {
  return <section className="section section-alt"><div className="site-container about-grid"><img src={interior.url} alt="Interior do BARBER CLUB, com cadeiras clássicas e iluminação acolhedora" loading="lazy" className="about-photo" /><div className="about-copy"><div className="eyebrow">A essência do clube</div><h2>Tradição que inspira.<br />Estilo que fica.</h2><p>O BARBER CLUB nasceu de uma ideia simples: transformar o cuidado masculino em um momento especial. Aqui, a tradição da barbearia encontra a precisão das técnicas modernas.</p><p>Mais do que um visual renovado, você encontra um espaço para desacelerar, trocar uma boa conversa e sair pronto para a sua melhor versão.</p><div className="about-facts"><div><strong>100%</strong><small>Atenção a você</small></div><div><strong>3</strong><small>Especialidades</small></div><div><strong>1</strong><small>Estilo: o seu</small></div></div>{!full && <Button variant="editorial" asChild><Link to="/sobre">Conheça nossa história <ArrowRight /></Link></Button>}{full && <BookingButton />}</div></div></section>;
}

export function GallerySection() {
  const [selected, setSelected] = useState<(typeof photos)[number] | null>(null);
  return <section className="section"><div className="site-container"><SectionHeading eyebrow="Dentro do BARBER CLUB" title="Um lugar à altura do seu estilo" description="Cada canto, cada gesto, cada detalhe. Sinta a atmosfera do nosso clube." /><div className="gallery-grid">{photos.map(photo => <Button variant="ghost" className="gallery-item" key={photo.title} onClick={() => setSelected(photo)} aria-label={`Ampliar imagem: ${photo.title}`}><img src={photo.src} alt={photo.alt} loading="lazy" /><span>{photo.title} <Plus size={11} className="inline ml-2" /></span></Button>)}</div></div><Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="max-w-4xl"><DialogTitle className="font-display text-2xl">{selected?.title}</DialogTitle><DialogDescription>Um olhar sobre o BARBER CLUB.</DialogDescription>{selected && <img src={selected.src} alt={selected.alt} className="w-full max-h-[70vh] object-contain" />}</DialogContent></Dialog></section>;
}

export function PricesSection() {
  return <section className="section"><div className="site-container"><div className="price-list">{[...services, { name: 'Corte + barba', description: 'A experiência completa: corte masculino e ritual de barba.', price: 'R$ 100', time: '70 min' }].map(item => <div className="price-row" key={item.name}><div><h3>{item.name}</h3><p>{item.description} · {item.time}</p></div><strong>{item.price}</strong></div>)}<p className="text-xs text-muted-foreground mt-6">Valores fictícios para esta barbearia demonstrativa.</p><div className="mt-8"><BookingButton /></div></div></div></section>;
}

export function ContactSection() {
  return <section className="section section-alt"><div className="site-container contact-grid"><div><div className="eyebrow">Seu próximo encontro com o estilo</div><h2>Esperamos por você.</h2><div className="contact-line"><MapPin /><div>Rua dos Cavalheiros, 128 — Vila Imperial<small>Cidade fictícia de Nova Aurora · Brasil<br />Endereço ilustrativo, sem estabelecimento real.</small></div></div><div className="contact-line"><Phone /><div>(00) 90000-0128<small>Telefone fictício</small></div></div><div className="contact-line"><Mail /><div>contato@barberclub.example<small>E-mail ilustrativo</small></div></div><div className="mt-5"><BookingButton /></div></div><div><div className="eyebrow"><Clock size={13} /> Reserve um momento para você</div><h2>Horários do clube</h2><div className="mt-6"><div className="hours-row"><span>Segunda a sexta</span><span>09h às 20h</span></div><div className="hours-row"><span>Sábado</span><span>09h às 18h</span></div><div className="hours-row"><span>Domingo e feriados</span><span>Fechado</span></div></div><p className="text-xs text-muted-foreground mt-5">Horários fictícios · Atendimento com hora marcada.</p></div></div></section>;
}

export function Footer() {
  return <><section className="cta-band"><div className="site-container cta-inner"><div><h2>Seu próximo capítulo começa na cadeira.</h2><p>Reserve um tempo para você. Nós cuidamos do resto.</p></div><BookingButton /></div></section><footer className="site-footer"><div className="site-container"><div className="footer-main"><div><Brand /><p className="footer-info">Estilo, tradição e cuidado.<br />Uma experiência à altura de quem você é.</p></div><div><div className="text-xs text-primary">VISITE O CLUBE</div><p className="footer-info">Rua dos Cavalheiros, 128 · Vila Imperial<br />Nova Aurora · Brasil (endereço fictício)</p></div><div><div className="text-xs text-primary">FALE COM A GENTE</div><p className="footer-info">(00) 90000-0128<br />contato@barberclub.example</p></div></div><div className="footer-bottom"><span>© 2026 BARBER CLUB. Todos os direitos reservados.</span><span>Barbearia fictícia · Imagens e informações ilustrativas.</span></div></div></footer></>;
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-intro site-container"><div className="eyebrow">{eyebrow}</div><h1 className="page-title">{title}</h1><p>{description}</p></div>;
}

export function pageHead(title: string, description: string) {
  return { meta: [{ title: `${title} | BARBER CLUB` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | BARBER CLUB` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] };
}
