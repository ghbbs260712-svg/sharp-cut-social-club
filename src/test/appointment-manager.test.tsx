import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppointmentManager } from '@/components/appointment-manager';

describe('consulta sem integrações ativadas', () => {
  it('não envia o WhatsApp nem oferece cancelamento após uma consulta válida', () => {
    const request = vi.spyOn(globalThis, 'fetch');
    try {
      render(<AppointmentManager />);
      fireEvent.change(screen.getByRole('textbox', { name: 'WhatsApp utilizado no agendamento' }), {
        target: { value: '(11) 99999-8888' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Consultar agendamentos' }));

      expect(request).not.toHaveBeenCalled();
      expect(screen.queryByRole('button', { name: 'Solicitar cancelamento' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Confirmar cancelamento' })).not.toBeInTheDocument();
    } finally {
      request.mockRestore();
    }
  });
});

describe('modo demonstração isolado', () => {
  it('carrega exemplos sem telefone, sem rede e sem armazenamento', () => {
    const request = vi.spyOn(globalThis, 'fetch');
    const storage = vi.spyOn(Storage.prototype, 'setItem');
    try {
      render(<AppointmentManager />);
      fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      expect(document.querySelectorAll('.appointment-record')).toHaveLength(3);
      expect(request).not.toHaveBeenCalled();
      expect(storage).not.toHaveBeenCalled();
    } finally {
      request.mockRestore();
      storage.mockRestore();
    }
  });

  it('altera apenas o exemplo confirmado, preserva os registros e impede cancelar o passado', async () => {
    const request = vi.spyOn(globalThis, 'fetch');
    try {
      render(<AppointmentManager />);
      fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
      const record = document.querySelector('.appointment-record');
      if (!(record instanceof HTMLElement)) throw new Error('Missing demo record');
      fireEvent.click(within(record).getByRole('button', { name: 'Solicitar cancelamento' }));
      expect(within(record).getByRole('button', { name: 'Solicitar cancelamento', hidden: true })).toBeEnabled();
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));
      await waitFor(() => expect(within(record).getByRole('button', { name: 'Cancelamento solicitado' })).toBeDisabled());
      expect(document.querySelectorAll('.appointment-record')).toHaveLength(3);
      expect(screen.getByRole('button', { name: 'Cancelamento indisponível' })).toBeDisabled();
      expect(request).not.toHaveBeenCalled();
    } finally {
      request.mockRestore();
    }
  });

  it('limpa o telefone anterior e descarta alterações fictícias ao sair', async () => {
    render(<AppointmentManager />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '(11) 99999-8888' } });
    fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
    const cancel = screen.getAllByRole('button', { name: 'Solicitar cancelamento' })[0];
    if (!cancel) throw new Error('Missing cancellation button');
    fireEvent.click(cancel);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancelamento solicitado' })).toBeDisabled());
    fireEvent.click(screen.getByRole('button', { name: 'Sair da demonstração' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(document.querySelectorAll('.appointment-record')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Testar demonstração' }));
    expect(screen.queryByRole('button', { name: 'Cancelamento solicitado' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Solicitar cancelamento' })).toHaveLength(2);
  });
});