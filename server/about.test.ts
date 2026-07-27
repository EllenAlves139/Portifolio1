import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

type AuthenticatedUser = NonNullable<TrpcContext['user']>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: 'admin-user',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
  };

  return { user };
}

describe('About Page', () => {


  it('should retrieve about page content via public procedure', async () => {
    const result = await appRouter.createCaller({}).settings.getAbout();
    
    expect(result).toBeDefined();
    expect(result.title).toBeDefined();
    expect(result.content1).toBeDefined();
    expect(result.content2).toBeDefined();
    expect(result.content3).toBeDefined();
  });

  it('should update about page content via admin procedure', async () => {
    const adminCtx = createAdminContext();
    const adminCaller = appRouter.createCaller(adminCtx);
    
    const aboutData = {
      title: 'Updated About',
      subtitle: 'Updated Subtitle',
      imageUrl: 'https://example.com/updated.jpg',
      content1: 'Updated content 1',
      content2: 'Updated content 2',
      content3: 'Updated content 3',
    };

    const result = await adminCaller.admin.settings.updateAbout(aboutData);
    expect(result.success).toBe(true);
    
    // Verify the update
    const updated = await appRouter.createCaller({}).settings.getAbout();
    expect(updated.title).toBe('Updated About');
  });

  it('should return about data with required fields', async () => {
    const result = await appRouter.createCaller({}).settings.getAbout();
    
    // Should have all required fields
    expect(result.title).toBeDefined();
    expect(result.subtitle).toBeDefined();
    expect(result.imageUrl).toBeDefined();
    expect(result.content1).toBeDefined();
    expect(result.content2).toBeDefined();
    expect(result.content3).toBeDefined();
  });


});
