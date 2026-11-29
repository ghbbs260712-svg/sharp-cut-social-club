import { fireEvent, render, screen } from '@testing-library/react';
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