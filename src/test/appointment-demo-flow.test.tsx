import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { AppointmentManager } from '@/components/appointment-manager';

vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children: ReactNode }) => <a>{children}</a> }));

describe('fluxo completo isolado da demonstração', () => {
  it('reserva, consulta, cancela, libera, notifica o proprietário e descarta ao sair sem rede ou armazenamento', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
    try {
      render(<AppointmentManager />);
      fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Agendar fictício' }), { button: 0, ctrlKey: false });
      fireEvent.change(screen.getByLabelText('Serviço'), { target: { value: 'Barba completa' } });
      fireEvent.change(screen.getByLabelText('Profissional'), { target: { value: 'André — fictício' } });
      fireEvent.change(screen.getByLabelText('Nome fictício'), { target: { value: 'Miguel Exemplo' } });
      fireEvent.click(screen.getByRole('button', { name: '09:00 — Disponível' }));
      fireEvent.click(screen.getByRole('button', { name: 'Revisar agendamento fictício' }));
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar agendamento fictício' }));
      fireEvent.click(screen.getByRole('button', { name: 'Ver em Meus Agendamentos' }));
      const name = screen.getByText('Miguel Exemplo');
      const record = name.closest('article');
      if (!record) throw new Error('Reserva não apareceu');
      expect(document.querySelectorAll('.appointment-record')).toHaveLength(4);
      fireEvent.click(within(record).getByRole('button', { name: 'Cancelar agendamento' }));
      fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
      expect(within(record).getByRole('button', { name: 'Cancelar agendamento' })).toBeEnabled();
      fireEvent.click(within(record).getByRole('button', { name: 'Cancelar agendamento' }));
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));
      await waitFor(() => expect(within(record).getByRole('button', { name: 'Cancelado' })).toBeDisabled());
      expect(document.querySelectorAll('.appointment-record')).toHaveLength(4);
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Painel do proprietário' }), { button: 0, ctrlKey: false });
      const row = within(screen.getByRole('table')).getByText('Miguel Exemplo').closest('tr');
      if (!row) throw new Error('Histórico não apareceu no proprietário');
      expect(within(row).getByText('Cancelado')).toBeInTheDocument();
      expect(screen.getByLabelText('09:00 — Disponível')).toBeInTheDocument();
      expect(document.querySelectorAll('.demo-notification')).toHaveLength(1);
      expect(within(screen.getByLabelText('Total de agendamentos')).getByText('4')).toBeInTheDocument();
      expect(within(screen.getByLabelText('Agendamentos cancelados')).getByText('1')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Marcar como lida' }));
      expect(screen.getByRole('button', { name: 'Notificação lida' })).toBeDisabled();
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Agendar fictício' }), { button: 0, ctrlKey: false });
      fireEvent.click(screen.getByRole('button', { name: 'Novo agendamento fictício' }));
      expect(screen.getByRole('button', { name: '09:00 — Disponível' })).toBeEnabled();
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Painel do proprietário' }), { button: 0, ctrlKey: false });
      expect(screen.getByRole('button', { name: 'Notificação lida' })).toBeDisabled();
      expect(document.querySelectorAll('.demo-notification')).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: 'Sair da demonstração' }));
      fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
      expect(document.querySelectorAll('.appointment-record')).toHaveLength(3);
      expect(screen.queryByText('Miguel Exemplo')).not.toBeInTheDocument();
      fireEvent.mouseDown(screen.getByRole('tab', { name: 'Painel do proprietário' }), { button: 0, ctrlKey: false });
      expect(document.querySelectorAll('.demo-notification')).toHaveLength(0);
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(storageSpy).not.toHaveBeenCalled();
    } finally { fetchSpy.mockRestore(); storageSpy.mockRestore(); }
  });
});