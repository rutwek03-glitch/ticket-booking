import { describe, expect, it } from 'vitest';
import { hasPermission } from './permissions';

describe('hasPermission', () => {
  it('lets a customer book seats but not create events', () => {
    expect(hasPermission('customer', 'book_seats')).toBe(true);
    expect(hasPermission('customer', 'create_event')).toBe(false);
  });

  it('lets an organizer view sales but not book seats', () => {
    expect(hasPermission('organizer', 'view_sales')).toBe(true);
    expect(hasPermission('organizer', 'book_seats')).toBe(false);
  });

  it('gives the admin management rights only the admin has', () => {
    expect(hasPermission('admin', 'manage_users')).toBe(true);
    expect(hasPermission('organizer', 'manage_users')).toBe(false);
  });

  it('denies everything for a missing or unknown role', () => {
    expect(hasPermission(null, 'view_events')).toBe(false);
    expect(hasPermission('hacker', 'view_events')).toBe(false);
  });
});