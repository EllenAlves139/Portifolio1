import { router, protectedProcedure } from './_core/trpc';
import { notifyOwner } from './_core/notification';
import { z } from 'zod';
import { getServiceById } from './db';

export const notificationsRouter = router({
  // Notify owner about new booking
  notifyNewBooking: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      clientName: z.string(),
      clientEmail: z.string(),
      serviceId: z.number(),
      scheduledDate: z.date(),
      clientPhone: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      try {
        const service = await getServiceById(input.serviceId);
        const serviceName = service?.name || 'Serviço desconhecido';
        
        const dateStr = input.scheduledDate.toLocaleDateString('pt-BR', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        const title = `Novo Agendamento Recebido - ${input.clientName}`;
        const content = `
Um novo agendamento foi recebido:

**Cliente:** ${input.clientName}
**Email:** ${input.clientEmail}
${input.clientPhone ? `**Telefone:** ${input.clientPhone}` : ''}
**Serviço:** ${serviceName}
**Data e Hora:** ${dateStr}
**ID do Agendamento:** #${input.bookingId}

Acesse o painel administrativo para confirmar ou cancelar este agendamento.
        `.trim();

        const success = await notifyOwner({ title, content });
        return { success };
      } catch (error) {
        console.error('Error notifying about new booking:', error);
        return { success: false };
      }
    }),

  // Notify owner about booking status change
  notifyBookingStatusChange: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      clientName: z.string(),
      clientEmail: z.string(),
      status: z.enum(['confirmed', 'cancelled', 'completed']),
      serviceId: z.number(),
      scheduledDate: z.date(),
    }))
    .mutation(async ({ input }) => {
      try {
        const service = await getServiceById(input.serviceId);
        const serviceName = service?.name || 'Serviço desconhecido';
        
        const statusLabel = {
          confirmed: 'Confirmado',
          cancelled: 'Cancelado',
          completed: 'Concluído',
        }[input.status];

        const dateStr = input.scheduledDate.toLocaleDateString('pt-BR', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        const title = `Agendamento ${statusLabel} - ${input.clientName}`;
        const content = `
O agendamento foi ${statusLabel.toLowerCase()}:

**Cliente:** ${input.clientName}
**Email:** ${input.clientEmail}
**Serviço:** ${serviceName}
**Data e Hora:** ${dateStr}
**Status:** ${statusLabel}
**ID do Agendamento:** #${input.bookingId}
        `.trim();

        const success = await notifyOwner({ title, content });
        return { success };
      } catch (error) {
        console.error('Error notifying about booking status change:', error);
        return { success: false };
      }
    }),
});
