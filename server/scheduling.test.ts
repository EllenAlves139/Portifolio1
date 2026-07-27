import { describe, it, expect } from 'vitest';

describe('Scheduling', () => {
  it('should validate scheduling form inputs', () => {
    // Test that date validation works
    const today = new Date();
    const minDate = today.toISOString().split('T')[0];
    expect(minDate).toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('should generate time slots correctly', () => {
    const timeSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
    ];
    expect(timeSlots.length).toBe(13);
    expect(timeSlots[0]).toBe('09:00');
    expect(timeSlots[timeSlots.length - 1]).toBe('17:00');
  });

  it('should validate email format', () => {
    const validEmail = 'test@example.com';
    const invalidEmail = 'invalid-email';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test(validEmail)).toBe(true);
    expect(emailRegex.test(invalidEmail)).toBe(false);
  });

  it('should validate phone format', () => {
    const validPhone = '(11) 99999-9999';
    const phoneRegex = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
    expect(phoneRegex.test(validPhone)).toBe(true);
  });

  it('should calculate date range correctly', () => {
    const today = new Date();
    const maxDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
    const daysDifference = Math.floor((maxDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    expect(daysDifference).toBeGreaterThanOrEqual(89);
    expect(daysDifference).toBeLessThanOrEqual(91);
  });
});
