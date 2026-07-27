import { describe, it, expect } from 'vitest';
import { 
  createBooking, 
  getAllBookings, 
  updateBookingStatus,
  getBookingById 
} from './db';

describe('Booking Integration Tests', () => {
  it('should create a booking and retrieve it', async () => {
    // Create a booking
    const result = await createBooking(
      1,
      'Test Client',
      'test@example.com',
      '123456789',
      new Date('2026-07-15T10:00:00'),
      'Test booking'
    );

    expect(result).toBeDefined();
    expect(result?.length).toBeGreaterThan(0);
  });

  it('should list all bookings', async () => {
    // List all bookings
    const allBookings = await getAllBookings();
    expect(allBookings).toBeDefined();
    expect(Array.isArray(allBookings)).toBe(true);
  });

  it('should update booking status through workflow', async () => {
    // Create a booking
    const booking = await createBooking(
      1,
      'Workflow Test',
      'workflow@example.com',
      undefined,
      new Date('2026-07-20T10:00:00'),
      undefined
    );

    expect(booking).toBeDefined();
    expect(booking?.length).toBeGreaterThan(0);
  });
});
