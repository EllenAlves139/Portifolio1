import { describe, it, expect, vi, beforeEach } from 'vitest';
import { z } from 'zod';

describe('Testimonials Validation', () => {
  // Schema de validação do backend
  const testimonialSchema = z.object({
    clientName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('Email inválido'),
    content: z.string().min(10, 'Depoimento deve ter pelo menos 10 caracteres').max(1000, 'Depoimento não pode ter mais de 1000 caracteres'),
    rating: z.number().min(1).max(5),
  });

  it('should accept valid testimonial', () => {
    const validTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: 'Adorei o trabalho realizado! Muito profissional e atencioso.',
      rating: 5,
    };

    const result = testimonialSchema.safeParse(validTestimonial);
    expect(result.success).toBe(true);
  });

  it('should reject testimonial with short name', () => {
    const invalidTestimonial = {
      clientName: 'J',
      email: 'joao@example.com',
      content: 'Adorei o trabalho realizado! Muito profissional e atencioso.',
      rating: 5,
    };

    const result = testimonialSchema.safeParse(invalidTestimonial);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('pelo menos 2 caracteres');
    }
  });

  it('should reject testimonial with invalid email', () => {
    const invalidTestimonial = {
      clientName: 'João Silva',
      email: 'invalid-email',
      content: 'Adorei o trabalho realizado! Muito profissional e atencioso.',
      rating: 5,
    };

    const result = testimonialSchema.safeParse(invalidTestimonial);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Email inválido');
    }
  });

  it('should reject testimonial with short content', () => {
    const invalidTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: 'Muito bom',
      rating: 5,
    };

    const result = testimonialSchema.safeParse(invalidTestimonial);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('pelo menos 10 caracteres');
    }
  });

  it('should reject testimonial with content exceeding max length', () => {
    const invalidTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: 'a'.repeat(1001),
      rating: 5,
    };

    const result = testimonialSchema.safeParse(invalidTestimonial);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('não pode ter mais de 1000 caracteres');
    }
  });

  it('should reject testimonial with invalid rating', () => {
    const invalidTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: 'Adorei o trabalho realizado! Muito profissional e atencioso.',
      rating: 6,
    };

    const result = testimonialSchema.safeParse(invalidTestimonial);
    expect(result.success).toBe(false);
  });

  it('should accept testimonial with exactly 10 characters', () => {
    const validTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: '1234567890',
      rating: 5,
    };

    const result = testimonialSchema.safeParse(validTestimonial);
    expect(result.success).toBe(true);
  });

  it('should accept testimonial with exactly 1000 characters', () => {
    const validTestimonial = {
      clientName: 'João Silva',
      email: 'joao@example.com',
      content: 'a'.repeat(1000),
      rating: 5,
    };

    const result = testimonialSchema.safeParse(validTestimonial);
    expect(result.success).toBe(true);
  });
});
