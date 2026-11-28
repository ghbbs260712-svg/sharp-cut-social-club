import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppointmentList } from '@/components/appointment-manager';
import type { ClientAppointment } from '@/lib/appointment-rules';

const futureAppointment: ClientAppointment = {
  id: 'appointment-1',
  clientName: 'Cliente de teste',
  service: 'Corte masculino',
  professional: 'Profissional de teste',
  startsAt: new Date(Date.now() + 86_400_000).toISOString(),
  status: 'confirmed',
};

describe('solicitação de cancelamento', () => {
  it('só envia após a confirmação e bloqueia uma segunda solicitação', async () => {
    const request = vi.fn().mockResolvedValue(undefined);
    render(<AppointmentList appointments={[futureAppointment]} onRequestCancellation={request} />);

    fireEvent.click(screen.getByRole('button', { name: 'Solicitar cancelamento' }));
    expect(request).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => expect(request).toHaveBeenCalledWith('appointment-1'));
    expect(screen.getByRole('button', { name: 'Cancelamento solicitado' })).toBeDisabled();
  });

  it('mantém o agendamento ativo quando a solicitação falha', async () => {
    const request = vi.fn().mockRejectedValue(new Error('indisponível'));
    render(<AppointmentList appointments={[futureAppointment]} onRequestCancellation={request} />);

    fireEvent.click(screen.getByRole('button', { name: 'Solicitar cancelamento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => expect(request).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Solicitar cancelamento' })).toBeEnabled());
    expect(screen.queryByRole('button', { name: 'Cancelamento solicitado' })).not.toBeInTheDocument();
  });

  it('não oferece cancelamento para um horário passado', () => {
    const request = vi.fn().mockResolvedValue(undefined);
    const pastAppointment = {
      ...futureAppointment,
      startsAt: new Date(Date.now() - 86_400_000).toISOString(),
    };
    render(<AppointmentList appointments={[pastAppointment]} onRequestCancellation={request} />);

    expect(screen.getByRole('button', { name: 'Cancelamento indisponível' })).toBeDisabled();
    expect(request).not.toHaveBeenCalled();
  });
});
