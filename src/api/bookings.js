const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function fetchBookedSeats(eventId, signal) {
  const res = await fetch(`${BASE}/bookings?eventId=${eventId}&status=confirmed`, { signal });
  if (!res.ok) throw new Error(`Failed to load bookings (${res.status})`);
  const bookings = await res.json();
  return bookings.flatMap((b) => b.seats);
}