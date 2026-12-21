import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchEventById } from '../api/events';
import { useAuth } from '../context/AuthContext';
import Can from '../components/Can';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [failure, setFailure] = useState(null); // { id, message }

  useEffect(() => {
    const controller = new AbortController();

    fetchEventById(id, controller.signal)
      .then(setEvent)
      .catch((err) => {
        if (err.name !== 'AbortError') setFailure({ id, message: err.message });
      });

    return () => controller.abort();
  }, [id]);

  // Derived values: no setState needed inside the effect
  const error = failure?.id === id ? failure.message : '';
  const loading = !error && String(event?.id) !== id;

  if (error) return <p role="alert" style={{ color: 'crimson' }}>{error}</p>;
  if (loading) return <p>Loading…</p>;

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