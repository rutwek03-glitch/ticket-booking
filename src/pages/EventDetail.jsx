import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchEventById } from '../api/events';
import { useAuth } from '../context/AuthContext';
import Can from '../components/Can';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchEventById(id, controller.signal)
      .then(setEvent)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert" style={{ color: 'crimson' }}>{error}</p>;
  if (!event) return null;

  return (
    <article>
      <Link to="/">← Back to listings</Link>
      <h1>{event.poster} {event.title}</h1>
      <p>{event.description}</p>
      <p><strong>Venue:</strong> {event.venue}</p>
      <p>
        <strong>When:</strong>{' '}
        {new Date(event.showtime).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
      </p>

      <h2>Prices</h2>
      <ul>
        {Object.entries(event.priceTiers).map(([rows, price]) => (
          <li key={rows}>Rows {rows}: ₹{price}</li>
        ))}
      </ul>

      <Can
        permission="book_seats"
        fallback={
          !user && (
            <p>
              <Link to="/login" state={{ from: { pathname: `/events/${event.id}` } }}>
                Log in as a customer
              </Link>{' '}
              to book seats.
            </p>
          )
        }
      >
        <Link to={`/events/${event.id}/seats`}>Select seats</Link>
      </Can>
    </article>
  );
}