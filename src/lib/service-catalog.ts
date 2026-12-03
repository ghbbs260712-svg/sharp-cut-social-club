import { Scissors, Sparkles, ShieldCheck } from 'lucide-react';
import interior from '@/assets/barber-interior.asset.json';
import cut from '@/assets/barber-cut.asset.json';
import beard from '@/assets/barber-beard.asset.json';

export const services = [
  { name: 'Corte masculino', description: 'Do clássico ao contemporâneo. Um corte que respeita sua personalidade e valoriza seu estilo.', price: 'R$ 65', time: '40 min', durationMinutes: 40, image: cut.url, icon: Scissors },
  { name: 'Barba completa', description: 'Alinhamento, toalha quente e navalha. O ritual de cuidado que a sua barba merece.', price: 'R$ 45', time: '30 min', durationMinutes: 30, image: beard.url, icon: Sparkles },
  { name: 'Acabamento', description: 'Contornos precisos e atenção aos detalhes. O toque final para manter o visual impecável.', price: 'R$ 25', time: '15 min', durationMinutes: 15, image: interior.url, icon: ShieldCheck },
];

export const bookingServices = [...services, { name: 'Corte + barba', price: 'R$ 100', time: '70 min', durationMinutes: 70 }];