/** No recipient by default: never route visitors to an invented business number. */
export function buildWhatsAppUrl(service: string, phone = '') {
  const digits = phone.replace(/[^0-9]/g, '');
  const recipient = /^[1-9]\d{7,14}$/.test(digits) ? digits : '';
  const message = `Olá! Gostaria de consultar um horário para ${service} no BARBER CLUB. Esta é uma demonstração de uma barbearia fictícia, não uma reserva confirmada.`;
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}