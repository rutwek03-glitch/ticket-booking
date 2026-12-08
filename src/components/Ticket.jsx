import { QRCodeSVG } from 'qrcode.react';

export default function Ticket({ booking, highlight = false, children }) {
  const cancelled = booking.status === 'cancelled';
  const title = booking.eventTitle ?? `Event #${booking.eventId}`;

  return (
    <article
      aria-label={`Ticket for ${title}`}
      style={{
        display: 'flex',
        gap: 16,
        flexWrap: 'wrap',
        border: highlight ? '2px solid #1a7f37' : '1px solid #ccc',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
        opacity: cancelled ? 0.6 : 1,
      }}
    >
      <div style={{ flex: '1 1 220px' }}>
        <h2 style={{ marginTop: 0 }}>{booking.poster} {title}</h2>
        {booking.venue && <p>{booking.venue}</p>}
        {booking.showtime && (
          <p>{new Date(booking.showtime).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}</p>
        )}
        <p><strong>Seats:</strong> {booking.seats.join(', ')}</p>
        <p><strong>Total paid:</strong> ₹{booking.total}</p>
        <p>
          <strong>Booking ID:</strong> #{booking.id} ·{' '}
          <strong>{cancelled ? 'Cancelled' : 'Confirmed'}</strong>
        </p>
        {children}
      </div>

      <div aria-label="Ticket QR code">
        <QRCodeSVG
          value={JSON.stringify({ bookingId: booking.id, eventId: booking.eventId, seats: booking.seats })}
          size={130}
        />
      </div>
    </article>
  );
}