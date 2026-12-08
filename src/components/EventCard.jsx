import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
  const prices = Object.values(event.priceTiers);
  const minPrice = Math.min(...prices);
  const date = new Date(event.showtime).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <article
      style={{
        border: '1px solid #ccc',
        borderRadius: 8,
        padding: 16,
        width: 260,
      }}
    >
      <div style={{ fontSize: 48 }} aria-hidden="true">{event.poster}</div>
      <h2 style={{ fontSize: 18, margin: '8px 0' }}>{event.title}</h2>
      <p style={{ margin: '4px 0' }}>
        <small>{event.type === 'movie' ? 'Movie' : 'Event'}</small>
      </p>
      <p style={{ margin: '4px 0' }}>{event.venue}</p>
      <p style={{ margin: '4px 0' }}>{date}</p>
      <p style={{ margin: '4px 0' }}>From ₹{minPrice}</p>
      <Link to={`/events/${event.id}`}>View details</Link>
    </article>
  );
}