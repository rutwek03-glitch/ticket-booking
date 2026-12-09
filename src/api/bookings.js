import api from './axiosInstance';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// fetch API: read booked seats for an event
export async function fetchBookedSeats(eventId, signal) {
  const res = await fetch(`${BASE}/bookings?eventId=${eventId}&status=confirmed`, { signal });
  if (!res.ok) throw new Error(`Failed to load bookings (${res.status})`);
  const bookings = await res.json();
  return bookings.flatMap((b) => b.seats);
}

// Axios: create, read and update bookings
export const createBooking = (booking) =>
  api.post('/bookings', booking).then((res) => res.data);

export const fetchUserBookings = (userId) =>
  api
    .get('/bookings', { params: { userId, _sort: 'id', _order: 'desc' } })
    .then((res) => res.data);

export const cancelBooking = (booking) =>
  api.put(`/bookings/${booking.id}`, { ...booking, status: 'cancelled' }).then((res) => res.data);

export const fetchConfirmedBookings = () =>
  api.get('/bookings', { params: { status: 'confirmed' } }).then((res) => res.data);