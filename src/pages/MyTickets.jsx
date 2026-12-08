import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cancelBooking, fetchUserBookings } from '../api/bookings';
import { useAuth } from '../context/AuthContext';
import Ticket from '../components/Ticket';

export default function MyTickets() {
  const { user } = useAuth();
  const location = useLocation();
  const newBookingId = location.state?.newBookingId;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchUserBookings(user.id)
      .then((data) => {
        if (!ignore) setBookings(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [user.id]);

  const handleCancel = async (booking) => {
    const ok = window.confirm(
      `Cancel your booking for ${booking.eventTitle ?? 'this event'}? Seats ${booking.seats.join(', ')} will be released.`
    );
    if (!ok) return;
    try {
      const updated = await cancelBooking(booking);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h1>My Tickets</h1>

      {newBookingId && (
        <p role="status" style={{ color: '#1a7f37' }}>
          Payment successful. Your booking #{newBookingId} is confirmed.
        </p>
      )}

      {loading && <p>Loading tickets…</p>}
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      {!loading && bookings.length === 0 && (
        <p>You have no bookings yet. <Link to="/">Browse events</Link></p>
      )}

      {bookings.map((b) => {
        const canCancel =
          b.status === 'confirmed' && (!b.showtime || new Date(b.showtime) > new Date());
        return (
          <Ticket key={b.id} booking={b} highlight={b.id === newBookingId}>
            <div className="no-print">
              <button onClick={() => window.print()}>Print ticket</button>{' '}
              {canCancel && <button onClick={() => handleCancel(b)}>Cancel booking</button>}
            </div>
          </Ticket>
        );
      })}
    </section>
  );
}