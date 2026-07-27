import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { adminRouter } from "./routers-admin";
import { notificationsRouter } from "./routers-notifications";
import { notifyOwner } from "./_core/notification";

// Helper to generate random PIN
function generatePin(): string {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

// Helper to generate client slug
function generateClientSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const random = Math.random().toString(36).substring(2, 8);
  return `${slug}-${random}`;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Albums
  albums: router({
    list: publicProcedure.query(() => db.getAllAlbums()),
    featured: publicProcedure.query(() => db.getFeaturedAlbums()),
    bySlug: publicProcedure.input(z.string()).query(async ({ input }) => {
      const album = await db.getAlbumBySlug(input);
      return album || null;
    }),
    byClientSlug: publicProcedure.input(z.string()).query(async ({ input }) => {
      const album = await db.getAlbumByClientSlug(input);
      return album || null;
    }),
  }),

  // Photos
  photos: router({
    carousel: publicProcedure.query(() => db.getCarouselPhotos()),
    byAlbum: publicProcedure.input(z.number()).query(({ input }) => db.getPhotosByAlbumId(input)),
  }),

  // Services
  services: router({
    list: publicProcedure.query(() => db.getAllServices()),
    byId: publicProcedure.input(z.number()).query(({ input }) => db.getServiceById(input)),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(() => db.getAllCategories()),
  }),

  // Bookings
  bookings: router({
    create: publicProcedure
      .input(z.object({
        serviceId: z.number(),
        clientName: z.string().min(2),
        clientEmail: z.string().email(),
        clientPhone: z.string().optional(),
        scheduledDate: z.date(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const result = await db.createBooking(
            input.serviceId,
            input.clientName,
            input.clientEmail,
            input.clientPhone,
            input.scheduledDate,
            input.notes
          );
          if (!result) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
          
          const bookingId = (result as any).insertId || 0;
          
          // Notify owner about new booking
          const service = await db.getServiceById(input.serviceId);
          const serviceName = service?.name || 'Servico desconhecido';
          const dateStr = input.scheduledDate.toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
          
          const title = `Novo Agendamento Recebido - ${input.clientName}`;
          const content = `Um novo agendamento foi recebido:\n\nCliente: ${input.clientName}\nEmail: ${input.clientEmail}\n${input.clientPhone ? `Telefone: ${input.clientPhone}\n` : ''}Servico: ${serviceName}\nData e Hora: ${dateStr}\nID: #${bookingId}\n\nAcesse o painel administrativo para confirmar ou cancelar.`;
          
          try {
            await notifyOwner({ title, content });
          } catch (notifyError) {
            console.error('Failed to notify owner about booking:', notifyError);
          }
          
          return { success: true, bookingId };
        } catch (error) {
          console.error('Create booking error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create booking' });
        }
      }),
  }),

  // Testimonials
  testimonials: router({
    list: publicProcedure.query(() => db.getActiveTestimonials()),
    create: publicProcedure
      .input(z.object({
        clientName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
        email: z.string().email('Email inválido'),
        content: z.string().min(10, 'Depoimento deve ter pelo menos 10 caracteres').max(1000, 'Depoimento não pode ter mais de 1000 caracteres'),
        rating: z.number().min(1).max(5),
      }))
      .mutation(async ({ input }) => {
        try {
          const { testimonials: testimonialsTable } = await import('../drizzle/schema');
          const db_instance = await db.getDb();
          if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

          await db_instance.insert(testimonialsTable).values({
            clientName: input.clientName,
            content: input.content,
            rating: input.rating,
            isActive: false,
          });

          return { success: true, message: 'Depoimento enviado! Será revisado em breve.' };
        } catch (error) {
          console.error('Testimonial creation error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Falha ao enviar depoimento' });
        }
      }),
  }),

  // Settings
  settings: router({
    getManifesto: publicProcedure.query(async () => {
      const setting = await db.getSetting('manifesto');
      if (!setting) {
        return {
          title: 'Manifesto Artístico',
          content1: 'Acredito que cada momento é uma obra de arte esperando para ser capturada. Minha missão é registrar a autenticidade, a emoção e a beleza dos seus momentos mais especiais.',
          content2: 'Com uma abordagem romântica e sensível, busco criar imagens que transcendem o tempo, tornando-se heranças visuais para as gerações futuras.',
          imageUrl: '/manus-storage/placeholder.jpg',
        };
      }
      return JSON.parse(setting.value);
    }),
    getAbout: publicProcedure.query(async () => {
      const setting = await db.getSetting('about');
      if (!setting) {
        return {
          title: 'Sobre Mim',
          subtitle: 'Conheca a historia por tras de cada fotografia',
          imageUrl: 'https://images.unsplash.com/photo-1606216174052-a76f0e5b6b4f?w=600&h=600&fit=crop',
          content1: 'Sou uma fotografa apaixonada por capturar momentos autenticos e emocionantes. Minha jornada comecou com uma simples camera e um grande sonho: transformar instantes em memorias eternas.',
          content2: 'Especializada em fotografia romantica e autoral, trabalho com casamentos, ensaios de familia, gestantes e eventos especiais. Cada sessao e uma oportunidade de contar uma historia unica atraves das minhas lentes.',
          content3: 'Acredito que a fotografia vai alem de capturar imagens. E sobre preservar emocoes, celebrar conexoes e criar legados visuais que transcendem geracoes.',
        };
      }
      return JSON.parse(setting.value);
    }),
    getBranding: publicProcedure.query(async () => {
      const setting = await db.getSetting('branding');
      if (!setting) {
        return {
          siteName: 'Ellen Alves Studio',
          logoUrl: '/manus-storage/logo-ea-clean_f2bb068d.png',
        };
      }
      return JSON.parse(setting.value);
    }),
  }),

  // Newsletter
  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const success = await db.subscribeNewsletter(input.email);
        if (!success) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to subscribe' });
        }
        return { success: true };
      }),
  }),

  // Contacts
  contacts: router({
    create: publicProcedure
      .input(z.object({ name: z.string(), phone: z.string(), message: z.string() }))
      .mutation(async ({ input }) => {
        const result = await db.createContact(input.name, input.phone, input.message);
        if (!result) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create contact' });
        }
        return { success: true };
      }),
  }),

  // Admin
  admin: adminRouter,

  // Notifications
  notifications: notificationsRouter,

  // Clients
  clients: router({
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(2),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const { hash } = await import('bcryptjs');
          const existingClient = await db.getClientByEmail(input.email);
          if (existingClient) {
            throw new TRPCError({ code: 'CONFLICT', message: 'Email já registrado' });
          }

          const passwordHash = await hash(input.password, 10);
          const result = await db.createClient({
            email: input.email,
            passwordHash,
            name: input.name,
            phone: input.phone,
          });

          return { success: true, clientId: result.id };
        } catch (error) {
          console.error('Client registration error:', error);
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao registrar cliente' });
        }
      }),

    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const { compare } = await import('bcryptjs');
          const client = await db.getClientByEmail(input.email);
          if (!client) {
            throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Email ou senha inválidos' });
          }

          const passwordValid = await compare(input.password, client.passwordHash);
          if (!passwordValid) {
            throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Email ou senha inválidos' });
          }

          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie('client_session', JSON.stringify({ clientId: client.id, email: client.email }), { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

          return { success: true, clientId: client.id, name: client.name };
        } catch (error) {
          console.error('Client login error:', error);
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao fazer login' });
        }
      }),

    me: publicProcedure.query(async ({ ctx }) => {
      try {
        const clientCookie = ctx.req.cookies?.client_session;
        if (!clientCookie) return null;

        const clientData = JSON.parse(clientCookie);
        const client = await db.getClientById(clientData.clientId);
        return client ? { id: client.id, email: client.email, name: client.name, phone: client.phone } : null;
      } catch (error) {
        console.error('Get client error:', error);
        return null;
      }
    }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie('client_session', { ...cookieOptions, maxAge: -1 });
      return { success: true };
    }),

    photos: router({
      myPhotos: publicProcedure.query(async ({ ctx }) => {
        try {
          const clientCookie = ctx.req.cookies?.client_session;
          if (!clientCookie) return [];

          const clientData = JSON.parse(clientCookie);
          const photos = await db.getPhotosByClientId(clientData.clientId);
          return photos;
        } catch (error) {
          console.error('Get client photos error:', error);
          return [];
        }
      }),

      authorize: publicProcedure
        .input(z.object({ photoId: z.number(), isAuthorized: z.boolean() }))
        .mutation(async ({ input, ctx }) => {
          try {
            const clientCookie = ctx.req.cookies?.client_session;
            if (!clientCookie) {
              throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Não autenticado' });
            }

            const clientData = JSON.parse(clientCookie);
            const photo = await db.getPhotoById(input.photoId);
            
            if (!photo || photo.clientId !== clientData.clientId) {
              throw new TRPCError({ code: 'FORBIDDEN', message: 'Foto não encontrada ou não pertence a você' });
            }

            await db.updatePhotoAuthorization(input.photoId, input.isAuthorized);
            return { success: true };
          } catch (error) {
            console.error('Authorize photo error:', error);
            if (error instanceof TRPCError) throw error;
            throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao autorizar foto' });
          }
        }),

      comments: router({
        create: publicProcedure
          .input(z.object({ photoId: z.number(), content: z.string().min(1).max(500) }))
          .mutation(async ({ input, ctx }) => {
            try {
              const clientCookie = ctx.req.cookies?.client_session;
              if (!clientCookie) {
                throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Nao autenticado' });
              }
              const clientData = JSON.parse(clientCookie);
              await db.createComment(clientData.clientId, input.photoId, input.content);
              return { success: true };
            } catch (error) {
              console.error('Create comment error:', error);
              if (error instanceof TRPCError) throw error;
              throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao criar comentario' });
            }
          }),

        list: publicProcedure
          .input(z.object({ photoId: z.number() }))
          .query(async ({ input }) => {
            try {
              return await db.getApprovedComments(input.photoId);
            } catch (error) {
              console.error('Get comments error:', error);
              return [];
            }
          }),

        delete: publicProcedure
          .input(z.object({ commentId: z.number() }))
          .mutation(async ({ input, ctx }) => {
            try {
              const clientCookie = ctx.req.cookies?.client_session;
              if (!clientCookie) {
                throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Nao autenticado' });
              }
              const clientData = JSON.parse(clientCookie);
              await db.deleteComment(input.commentId);
              return { success: true };
            } catch (error) {
              console.error('Delete comment error:', error);
              if (error instanceof TRPCError) throw error;
              throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao deletar comentario' });
            }
          }),
      }),

      favorites: router({
        add: publicProcedure
          .input(z.object({ photoId: z.number() }))
          .mutation(async ({ input, ctx }) => {
            try {
              const clientCookie = ctx.req.cookies?.client_session;
              if (!clientCookie) {
                throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Não autenticado' });
              }
              const clientData = JSON.parse(clientCookie);
              await db.addFavorite(clientData.clientId, input.photoId);
              return { success: true };
            } catch (error) {
              console.error('Add favorite error:', error);
              if (error instanceof TRPCError) throw error;
              throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao adicionar favorito' });
            }
          }),

        remove: publicProcedure
          .input(z.object({ photoId: z.number() }))
          .mutation(async ({ input, ctx }) => {
            try {
              const clientCookie = ctx.req.cookies?.client_session;
              if (!clientCookie) {
                throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Não autenticado' });
              }
              const clientData = JSON.parse(clientCookie);
              await db.removeFavorite(clientData.clientId, input.photoId);
              return { success: true };
            } catch (error) {
              console.error('Remove favorite error:', error);
              if (error instanceof TRPCError) throw error;
              throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao remover favorito' });
            }
          }),

        list: publicProcedure.query(async ({ ctx }) => {
          try {
            const clientCookie = ctx.req.cookies?.client_session;
            if (!clientCookie) return [];
            const clientData = JSON.parse(clientCookie);
            return await db.getFavorites(clientData.clientId);
          } catch (error) {
            console.error('Get favorites error:', error);
            return [];
          }
        }),
      }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
export type AdminRouter = typeof adminRouter;
