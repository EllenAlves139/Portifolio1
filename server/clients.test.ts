import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as db from './db';
import { hash, compare } from 'bcryptjs';

describe('Client Authentication', () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123';
  let testClientId: number;

  beforeAll(async () => {
    // Clean up any existing test client
    try {
      const existing = await db.getClientByEmail(testEmail);
      if (existing) {
        // Note: We can't delete easily, so we'll use a unique email
      }
    } catch (error) {
      // Ignore
    }
  });

  afterAll(async () => {
    // Cleanup is handled by test isolation
  });

  it('should create a client with hashed password', async () => {
    const passwordHash = await hash(testPassword, 10);
    
    const result = await db.createClient({
      email: testEmail,
      passwordHash,
      name: 'Test Client',
      phone: '(31) 99999-9999',
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    testClientId = result.id;
  });

  it('should retrieve client by email', async () => {
    const client = await db.getClientByEmail(testEmail);
    
    expect(client).toBeDefined();
    expect(client?.email).toBe(testEmail);
    expect(client?.name).toBe('Test Client');
    expect(client?.phone).toBe('(31) 99999-9999');
  });

  it('should retrieve client by id', async () => {
    const client = await db.getClientById(testClientId);
    
    expect(client).toBeDefined();
    expect(client?.id).toBe(testClientId);
    expect(client?.email).toBe(testEmail);
  });

  it('should verify password hash correctly', async () => {
    const client = await db.getClientByEmail(testEmail);
    expect(client).toBeDefined();

    if (client) {
      const isValid = await compare(testPassword, client.passwordHash);
      expect(isValid).toBe(true);

      const isInvalid = await compare('WrongPassword', client.passwordHash);
      expect(isInvalid).toBe(false);
    }
  });

  it('should not find non-existent client', async () => {
    const client = await db.getClientByEmail('nonexistent@example.com');
    expect(client).toBeNull();
  });

  it('should not find client with invalid id', async () => {
    const client = await db.getClientById(99999);
    expect(client).toBeNull();
  });
});
