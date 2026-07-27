import { describe, it, expect, beforeAll } from 'vitest';
import * as db from './db';

describe('Manifesto Settings', () => {
  beforeAll(async () => {
    // Ensure database connection
    const dbInstance = await db.getDb();
    if (!dbInstance) {
      console.warn('Database not available for tests');
    }
  });

  it('should save and retrieve manifesto settings', async () => {
    const testManifesto = {
      title: 'Test Manifesto',
      content1: 'Test content 1',
      content2: 'Test content 2',
      imageUrl: 'https://example.com/image.jpg',
    };

    // Save manifesto
    const saved = await db.updateSetting('manifesto', JSON.stringify(testManifesto));
    expect(saved).toBeDefined();
    expect(saved?.value).toBeDefined();

    // Retrieve manifesto
    const retrieved = await db.getSetting('manifesto');
    expect(retrieved).toBeDefined();
    expect(retrieved?.value).toBeDefined();

    if (retrieved?.value) {
      const parsed = JSON.parse(retrieved.value);
      expect(parsed.title).toBe(testManifesto.title);
      expect(parsed.content1).toBe(testManifesto.content1);
      expect(parsed.content2).toBe(testManifesto.content2);
      expect(parsed.imageUrl).toBe(testManifesto.imageUrl);
    }
  });
});
