const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function fetchEvents(signal) {
  const res = await fetch(`${BASE}/events`, { signal });
  if (!res.ok) throw new Error(`Failed to load events (${res.status})`);
  return res.json();
}

export async function fetchEventById(id, signal) {
  const res = await fetch(`${BASE}/events/${id}`, { signal });
  if (!res.ok) throw new Error(`Event not found (${res.status})`);
  return res.json();
}