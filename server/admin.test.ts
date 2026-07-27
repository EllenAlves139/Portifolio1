import { describe, expect, it, beforeEach, vi, afterEach } from 'vitest';
import { adminRouter } from './routers-admin';
import type { TrpcContext } from './_core/context';

// Mock user for testing
const mockAdminUser = {
  id: 1,
  openId: 'admin-user',
  email: 'admin@example.com',
  name: 'Admin User',
  loginMethod: 'manus',
  role: 'admin' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

// Create mock context
function createMockContext(): TrpcContext {
  return {
    user: mockAdminUser,
    req: {
      protocol: 'https',
      headers: {},
    } as TrpcContext['req'],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext['res'],
  };
}

// Mock getDb function before importing adminRouter
vi.mock('./db', () => {
  const mockDb = {
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue({ insertId: 1 }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue({}),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue({}),
    }),
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([]),
        }),
      }),
    }),
  };

  return {
    getDb: vi.fn().mockResolvedValue(mockDb),
  };
});

describe('Admin Router', () => {
  describe('albums', () => {
    it('should create an album', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.albums.create({
        title: 'Aniversário da Sofia',
        subtitle: 'Festa de 5 anos',
        description: 'Fotos do aniversário',
        coverUrl: 'https://example.com/cover.jpg',
        categoryId: 1,
        isFeatured: false,
      });

      expect(result.success).toBe(true);
    });

    it('should regenerate PIN for an album', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.albums.regeneratePin(1);

      expect(result.success).toBe(true);
      expect(result.newPin).toBeDefined();
      expect(result.newPin).toMatch(/^\d{4}$/);
    });

    it('should delete an album', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.albums.delete(1);

      expect(result.success).toBe(true);
    });
  });

  describe('categories', () => {
    it('should create a category', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.categories.create({
        name: 'Ensaios',
        description: 'Fotos de ensaios profissionais',
      });

      expect(result.success).toBe(true);
    });

    it('should delete a category', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.categories.delete(1);

      expect(result.success).toBe(true);
    });
  });

  describe('testimonials', () => {
    it('should create a testimonial', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.testimonials.create({
        clientName: 'Maria Silva',
        content: 'Fotos lindas e profissionais!',
        rating: 5,
      });

      expect(result.success).toBe(true);
    });

    it('should delete a testimonial', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.testimonials.delete(1);

      expect(result.success).toBe(true);
    });
  });

  describe('photos', () => {
    it('should create a photo', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.photos.create({
        albumId: 1,
        url: 'https://example.com/photo.jpg',
        name: 'Foto 1',
        alt: 'Descrição da foto',
        orderIndex: 0,
        isCarousel: false,
      });

      expect(result.success).toBe(true);
    });

    it('should delete a photo', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.photos.delete(1);

      expect(result.success).toBe(true);
    });

    it('should delete multiple photos in batch', async () => {
      const ctx = createMockContext();
      const caller = adminRouter.createCaller(ctx);

      const result = await caller.photos.deleteMany([1, 2, 3]);

      expect(result.success).toBe(true);
    });
  });
});
