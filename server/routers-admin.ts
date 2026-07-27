import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { notifyOwner } from './_core/notification';
import { getDb } from "./db";
import { albums, photos, categories, testimonials } from "../drizzle/schema";
import { eq, inArray } from "drizzle-orm";
import { uploadPhotoToSupabase } from "./supabase-storage";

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

export const adminRouter = router({
  // Albums Management
  albums: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        subtitle: z.string().optional(),
        description: z.string().optional(),
        coverUrl: z.string(),
        categoryId: z.number(),
        isFeatured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const slug = input.title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');

        const clientSlug = generateClientSlug(input.title);
        const pin = generatePin();

        try {
          await db_instance.insert(albums).values({
            title: input.title,
            slug,
            clientSlug,
            subtitle: input.subtitle,
            description: input.description,
            coverUrl: input.coverUrl,
            categoryId: input.categoryId,
            pin,
            isFeatured: input.isFeatured,
          });

          return { success: true }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          console.error('[Admin] Failed to create album:', errorMsg, error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: `Failed to create album: ${errorMsg}` });
        }
      }),

    regeneratePin: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: albumId }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const newPin = generatePin();

        try {
          await db_instance.update(albums).set({ pin: newPin }).where(eq(albums.id, albumId));
          return { success: true, newPin };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to regenerate PIN' });
        }
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: albumId }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.delete(albums).where(eq(albums.id, albumId));
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete album' });
        }
      }),
  }),

  // Categories Management
  categories: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const slug = input.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');

        try {
          await db_instance.insert(categories).values({
            name: input.name,
            slug,
            description: input.description,
          });

          return { success: true };
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          console.error('[Admin] Failed to create category:', errorMsg, error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: `Failed to create category: ${errorMsg}` });
        }
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: categoryId }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.delete(categories).where(eq(categories.id, categoryId));
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete category' });
        }
      }),
  }),

  // Testimonials Management
  testimonials: router({
    list: protectedProcedure.query(async () => {
      const db_instance = await getDb();
      if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      try {
        return await db_instance.select().from(testimonials).orderBy(testimonials.createdAt);
      } catch (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch testimonials' });
      }
    }),

    create: protectedProcedure
      .input(z.object({
        clientName: z.string(),
        content: z.string(),
        rating: z.number().min(1).max(5),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.insert(testimonials).values({
            clientName: input.clientName,
            content: input.content,
            rating: input.rating,
            isActive: true,
          });

          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create testimonial' });
        }
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        isActive: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.update(testimonials).set({ isActive: input.isActive }).where(eq(testimonials.id, input.id));
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update testimonial' });
        }
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: testimonialId }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.delete(testimonials).where(eq(testimonials.id, testimonialId));
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete testimonial' });
        }
      }),
  }),

  // Photos Management
  photos: router({
    create: protectedProcedure
      .input(z.object({
        albumId: z.number(),
        url: z.string(),
        name: z.string().optional(),
        alt: z.string().optional(),
        orderIndex: z.number().default(0),
        isCarousel: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.insert(photos).values(input);
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create photo' });
        }
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        alt: z.string().optional(),
        orderIndex: z.number().optional(),
        isCarousel: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          const updateData: any = {};
          if (input.name) updateData.name = input.name;
          if (input.alt) updateData.alt = input.alt;
          if (input.orderIndex !== undefined) updateData.orderIndex = input.orderIndex;
          if (input.isCarousel !== undefined) updateData.isCarousel = input.isCarousel;

          await db_instance.update(photos).set(updateData).where(eq(photos.id, input.id));

          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update photo' });
        }
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          await db_instance.delete(photos).where(eq(photos.id, input));
          return { success: true };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete photo' });
        }
      }),

    upload: protectedProcedure
      .input(z.object({
        albumId: z.number(),
        fileName: z.string(),
        fileData: z.string(),
        photoName: z.string().optional(),
        mimeType: z.string().optional().default('image/jpeg'),
      }))
      .mutation(async ({ input }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        try {
          const fileBuffer = Buffer.from(input.fileData, 'base64');
          
          // Determine image type based on albumId
          // albumId = -1: album cover
          // albumId < -1: settings image (About, Manifesto)
          // albumId = 0: carousel photo
          // albumId > 0: album photo
          const isAlbumCover = input.albumId === -1;
          const isSettingsImage = input.albumId < -1;
          let folderPrefix: string | undefined;
          
          if (isAlbumCover && input.photoName) {
            // Use album-covers folder for album cover images
            folderPrefix = `album-covers/${input.photoName.toLowerCase()}`;
          } else if (isSettingsImage && input.photoName) {
            // Use settings folder for About and Manifesto images
            folderPrefix = `settings/${input.photoName.toLowerCase()}`;
          }
          
          const photoUrl = await uploadPhotoToSupabase(
            input.fileName,
            fileBuffer,
            Math.abs(input.albumId),
            folderPrefix,
            input.mimeType
          );

          // Only persist to database if not a settings page image or album cover (albumId < 0)
          if (!isSettingsImage && !isAlbumCover) {
            // Persist photo to database for carousel/albums
            const isCarousel = input.albumId === 0; // 0 indicates carousel photo
            const photoData = {
              albumId: input.albumId,
              url: photoUrl,
              name: input.photoName || input.fileName,
              alt: input.photoName || input.fileName,
              orderIndex: 0,
              isCarousel,
            };

            await db_instance.insert(photos).values(photoData);
          }

          if (!photoUrl) {
            throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to get upload URL' });
          }

          return { success: true, url: photoUrl };
        } catch (error) {
          console.error('Photo upload error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to upload photo' });
        }
      }),

    deleteMany: protectedProcedure
      .input(z.array(z.number()))
      .mutation(async ({ input: photoIds }) => {
        const db_instance = await getDb();
        if (!db_instance) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        if (photoIds.length === 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'No photos to delete' });
        }

        try {
          // Delete all photos in a single query using IN clause
          await db_instance.delete(photos).where(inArray(photos.id, photoIds));
          return { success: true, deletedCount: photoIds.length };
        } catch (error) {
          console.error('Batch delete error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete photos' });
        }
      }),
  }),

  // Settings Management
  settings: router({
    updateManifesto: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        content1: z.string().min(1),
        content2: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        try {
          const manifestoData = {
            title: input.title,
            content1: input.content1,
            content2: input.content2,
          };

          await db.updateSetting('manifesto', JSON.stringify(manifestoData));
          return { success: true };
        } catch (error) {
          console.error('Update manifesto error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update manifesto' });
        }
      }),
    updateAbout: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        subtitle: z.string().min(1),
        imageUrl: z.string().min(1),
        content1: z.string().min(1),
        content2: z.string().min(1),
        content3: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        try {
          const aboutData = {
            title: input.title,
            subtitle: input.subtitle,
            imageUrl: input.imageUrl,
            content1: input.content1,
            content2: input.content2,
            content3: input.content3,
          };

          await db.updateSetting('about', JSON.stringify(aboutData));
          return { success: true };
        } catch (error) {
          console.error('Update about error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update about page' });
        }
      }),
    uploadBrandingLogo: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        try {
          const { storagePut } = await import('./storage');
          const base64Data = input.fileData.includes(',') ? input.fileData.split(',')[1] : input.fileData;
          const buffer = Buffer.from(base64Data, 'base64');
          const result = await storagePut(`branding/${input.fileName}`, buffer, input.mimeType);
          return result;
        } catch (error) {
          console.error('Upload branding logo error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to upload logo' });
        }
      }),
    updateBranding: protectedProcedure
      .input(z.object({
        siteName: z.string().min(1),
        logoUrl: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        try {
          const brandingData = {
            siteName: input.siteName,
            logoUrl: input.logoUrl,
          };

          await db.updateSetting('branding', JSON.stringify(brandingData));
          return { success: true };
        } catch (error) {
          console.error('Update branding error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update branding' });
        }
      }),
  }),

  // Services Management
  services: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.string().min(1),
        duration: z.number().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        try {
          const result = await db.createService(input.name, input.description, input.price, input.duration);
          return { success: true };
        } catch (error) {
          console.error('Create service error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create service' });
        }
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.string().min(1),
        duration: z.number().min(1),
        isActive: z.boolean(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        try {
          await db.updateService(input.id, input.name, input.description, input.price, input.duration, input.isActive);
          return { success: true };
        } catch (error) {
          console.error('Update service error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update service' });
        }
      }),
    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        try {
          await db.deleteService(input);
          return { success: true };
        } catch (error) {
          console.error('Delete service error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete service' });
        }
      }),
  }),

  // Bookings Management
  bookings: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        return await db.getAllBookings();
      }),
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        try {
          const booking = await db.getBookingById(input.id);
          if (!booking) {
            throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
          }

          await db.updateBookingStatus(input.id, input.status);
          
          const service = await db.getServiceById(booking.serviceId);
          const serviceName = service?.name || 'Servico desconhecido';
          const statusLabel: Record<string, string> = {
            confirmed: 'Confirmado',
            cancelled: 'Cancelado',
            completed: 'Concluido',
            pending: 'Pendente',
          };
          
          const dateStr = booking.scheduledDate.toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
          
          const title = `Agendamento ${statusLabel[input.status]} - ${booking.clientName}`;
          const content = `O agendamento foi ${statusLabel[input.status].toLowerCase()}:\n\nCliente: ${booking.clientName}\nEmail: ${booking.clientEmail}\nServico: ${serviceName}\nData e Hora: ${dateStr}\nStatus: ${statusLabel[input.status]}\nID: #${input.id}`;
          
          try {
            await notifyOwner({ title, content });
          } catch (notifyError) {
            console.error('Failed to notify owner about booking status change:', notifyError);
          }
          
          return { success: true };
        } catch (error) {
          console.error('Update booking status error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update booking status' });
        }
      }),
  }),

  // Contacts Management
  contacts: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllContacts();
    }),
    markAsRead: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: id }) => {
        const success = await db.markContactAsRead(id);
        if (!success) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to mark contact as read' });
        }
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input: id }) => {
        const success = await db.deleteContact(id);
        if (!success) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete contact' });
        }
        return { success: true };
      }),
  }),
  // Clients Management
  clients: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllClients();
    }),
    photosByClient: protectedProcedure
      .input(z.number())
      .query(async ({ input: clientId }) => {
        return await db.getPhotosByClientId(clientId);
      }),
    authorizePhoto: protectedProcedure
      .input(z.object({ photoId: z.number(), isAuthorized: z.boolean() }))
      .mutation(async ({ input }) => {
        await db.updatePhotoAuthorization(input.photoId, input.isAuthorized);
        return { success: true };
      }),
  }),
});
