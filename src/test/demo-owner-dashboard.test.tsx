import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DemoOwnerDashboard } from '@/components/demo-owner-dashboard';
import type { ClientAppointment } from '@/lib/appointment-rules';

const appointments: ClientAppointment[] = [
  { id: 'one', clientName: 'Miguel Exemplo', service: 'Corte masculino', professional: 'Rafael — fictício', startsAt: '2026-12-08T17:00:00Z', status: 'confirmed' },
  { id: 'two', clientName: 'Pedro Exemplo', service: 'Barba completa', professional: 'André — fictício', startsAt: '2026-12-07T13:00:00Z', status: 'cancelled' },
];

function renderDashboard() {
  return render(<DemoOwnerDashboard appointments={appointments} notifications={[]} markRead={vi.fn()} dates={['2026-12-08']} ownerDay="2026-12-08" setOwnerDay={vi.fn()} ownerProfessional="Rafael — fictício" setOwnerProfessional={vi.fn()} ownerService="Corte masculino" setOwnerService={vi.fn()} />);
}

describe('controles do painel demonstrativo', () => {
  it('aplica pesquisa e filtros combinados à tabela, sem alterar os indicadores gerais', () => {
    renderDashboard();
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    fireEvent.change(screen.getByLabelText('Pesquisar cliente'), { target: { value: 'Miguel' } });
    expect(within(table).getAllByRole('row')).toHaveLength(2);
    expect(within(table).queryByText('Pedro Exemplo')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Status', { exact: true }), { target: { value: 'cancelled' } });
    expect(within(table).getAllByRole('row')).toHaveLength(1);
    fireEvent.click(screen.getByLabelText('Limpar filtros', { exact: true }));
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    fireEvent.change(screen.getByLabelText('Profissional do agendamento'), { target: { value: 'André — fictício' } });
    expect(within(table).getByText('Pedro Exemplo')).toBeInTheDocument();
    expect(within(table).queryByText('Miguel Exemplo')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Data do agendamento'), { target: { value: '2026-12-08' } });
    expect(within(table).getAllByRole('row')).toHaveLength(1);
    fireEvent.change(screen.getByLabelText('Data do agendamento'), { target: { value: '2026-12-07' } });
    expect(within(table).getAllByRole('row')).toHaveLength(2);
    expect(within(screen.getByLabelText('Total de agendamentos')).getByText('2')).toBeInTheDocument();
  });
  it('abre detalhes do registro selecionado sem confundir clientes', () => {
    renderDashboard();
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes de Pedro Exemplo' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Pedro Exemplo')).toBeInTheDocument();
    expect(within(dialog).getByText('Barba completa')).toBeInTheDocument();
    expect(within(dialog).queryByText('Miguel Exemplo')).not.toBeInTheDocument();
  });
});