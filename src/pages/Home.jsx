import { useEffect, useMemo, useState } from 'react';
import { fetchEvents } from '../api/events';
import EventCard from '../components/EventCard';
import FilterBar from '../components/FilterBar';

const INITIAL_FILTERS = { search: '', type: 'all', date: '', maxPrice: '' };

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    const controller = new AbortController();

    fetchEvents(controller.signal)
      .then(setEvents)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      const matchesSearch =
        !filters.search ||
        ev.title.toLowerCase().includes(filters.search.toLowerCase());
      const matchesType = filters.type === 'all' || ev.type === filters.type;
      const matchesDate = !filters.date || ev.showtime.startsWith(filters.date);
      const matchesPrice =
        !filters.maxPrice ||
        Math.min(...Object.values(ev.priceTiers)) <= Number(filters.maxPrice);
      return matchesSearch && matchesType && matchesDate && matchesPrice;
    });
  }, [events, filters]);

  return (
    <section>
      <h1>Movies & Events</h1>
      <FilterBar filters={filters} onChange={setFilters} />

      {loading && <p>Loading events…</p>}
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}. Is the API running (npm run api)?</p>}

      {!loading && !error && filtered.length === 0 && <p>No events match your filters.</p>}

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {filtered.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
    </section>
  );
}