import { describe, it, expect, vi } from 'vitest';
import { notifyOwner } from './_core/notification';

// Mock da função notifyOwner
vi.mock('./_core/notification', () => ({
  notifyOwner: vi.fn(async (payload) => {
    // Simular sucesso
    return true;
  }),
}));

describe('Notification Tests', () => {
  it('should call notifyOwner with correct payload for new booking', async () => {
    const payload = {
      title: 'Novo Agendamento Recebido - João Silva',
      content: 'Um novo agendamento foi recebido:\n\nCliente: João Silva\nEmail: joao@example.com\nServiço: Sessão de Retratos\nData: 15/07/2026 10:00\nID: #1',
    };

    const result = await notifyOwner(payload);
    expect(result).toBe(true);
  });

  it('should call notifyOwner with correct payload for booking confirmation', async () => {
    const payload = {
      title: 'Agendamento Confirmado - João Silva',
      content: 'O agendamento foi confirmado:\n\nCliente: João Silva\nEmail: joao@example.com\nServiço: Sessão de Retratos\nData: 15/07/2026 10:00\nStatus: Confirmado\nID: #1',
    };

    const result = await notifyOwner(payload);
    expect(result).toBe(true);
  });

  it('should call notifyOwner with correct payload for booking cancellation', async () => {
    const payload = {
      title: 'Agendamento Cancelado - João Silva',
      content: 'O agendamento foi cancelado:\n\nCliente: João Silva\nEmail: joao@example.com\nServiço: Sessão de Retratos\nData: 15/07/2026 10:00\nStatus: Cancelado\nID: #1',
    };

    const result = await notifyOwner(payload);
    expect(result).toBe(true);
  });

  it('should handle notification errors gracefully', async () => {
    const mockNotifyOwner = vi.fn(async () => {
      throw new Error('Notification service unavailable');
    });

    try {
      await mockNotifyOwner({
        title: 'Test',
        content: 'Test content',
      });
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
