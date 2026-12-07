export const ROLES = {
  CUSTOMER: 'customer',
  ORGANIZER: 'organizer',
  ADMIN: 'admin',
};

export const PERMISSIONS = {
  customer: ['view_events', 'book_seats', 'view_my_tickets'],
  organizer: ['view_events', 'create_event', 'view_sales'],
  admin: ['view_events', 'create_event', 'view_sales', 'manage_users'],
};

export const hasPermission = (role, permission) =>
  PERMISSIONS[role]?.includes(permission) ?? false;