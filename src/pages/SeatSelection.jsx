import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchEventById } from '../api/events';
import { fetchBookedSeats } from '../api/bookings';
import { useBooking } from '../context/BookingContext';
import SeatMap from '../components/SeatMap';
import { MAX_SEATS, allSeatIds, getPriceForSeat, totalPrice } from '../utils/seatHelpers';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

export default function SeatSelection() {
  const { id } = useParams();
    const navigate = useNavigate();
  const location = useLocation();
  const { state, dispatch } = useBooking();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [checking, setChecking] = useState(false);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Load event + already booked seats
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      fetchEventById(id, controller.signal),
      fetchBookedSeats(id, controller.signal),
    ])
      .then(([ev, booked]) => {
        dispatch({ type: 'INIT_EVENT', eventId: id });
        dispatch({ type: 'SET_BOOKED', seats: booked });
        setEvent(ev);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, dispatch]);

  // Simulate another customer booking a random seat every 20 seconds
  useEffect(() => {
    if (!event) return;
    const timer = setInterval(() => {
      const { booked, selected } = stateRef.current;
      const free = allSeatIds(event.rows, event.cols).filter((s) => !booked.includes(s));
      if (free.length === 0) return;
      const pick = free[Math.floor(Math.random() * free.length)];
      dispatch({ type: 'ADD_BOOKED', seat: pick });
      if (selected.includes(pick)) {
        setNotice(`Seat ${pick} was just booked by another customer and was removed from your selection.`);
      }
    }, 20000);
    return () => clearInterval(timer);
  }, [event, dispatch]);

  const toggleSeat = useCallback((seat) => dispatch({ type: 'TOGGLE_SEAT', seat }), [dispatch]);

  const total = useMemo(
    () => (event ? totalPrice(state.selected, event.priceTiers) : 0),
    [state.selected, event]
  );

  const handleContinue = async () => {
    setChecking(true);
    setNotice('');
    try {
      const latest = await fetchBookedSeats(id);
      const taken = state.selected.filter((s) => latest.includes(s));
      dispatch({ type: 'SET_BOOKED', seats: latest });
      if (taken.length > 0) {
        setNotice(`Seat ${taken.join(', ')} was just booked by someone else. Please choose another.`);
        return;
      }
      navigate(`/events/${id}/checkout`);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <p>Loading seats…</p>;
  if (error) return <p role="alert" style={{ color: 'crimson' }}>{error}</p>;
  if (!event) return null;

  return (
    <section>
      <Link to={`/events/${event.id}`}>← Back to details</Link>
      <h1>Select seats: {event.title}</h1>
      <p>
        {event.venue} ·{' '}
        {new Date(event.showtime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <p>
        Use the arrow keys to move between seats, and Space or Enter to select. You can pick up to{' '}
        {MAX_SEATS} seats.
      </p>

      <div aria-live="assertive">
        {notice && <p role="alert" style={{ color: 'crimson' }}>{notice}</p>}
      </div>

      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <SeatMap
          rows={event.rows}
          cols={event.cols}
          priceTiers={event.priceTiers}
          selected={state.selected}
          booked={state.booked}
          onToggle={toggleSeat}
        />

        <aside
          aria-label="Booking summary"
          style={{ border: '1px solid #ccc', borderRadius: 8, padding: 16, minWidth: 240 }}
        >
          <h2 style={{ marginTop: 0 }}>Your selection</h2>
          {state.selected.length === 0 ? (
            <p>No seats selected yet.</p>
          ) : (
            <ul>
              {state.selected.map((s) => (
                <li key={s}>
                  Seat {s}: ₹{getPriceForSeat(event.priceTiers, s)}
                </li>
              ))}
            </ul>
          )}
          {state.selected.length >= MAX_SEATS && <p>Maximum of {MAX_SEATS} seats reached.</p>}
          <p><strong>Total: ₹{total}</strong></p>

          <button
            onClick={() => dispatch({ type: 'CLEAR_SELECTION' })}
            disabled={state.selected.length === 0}
          >
            Clear
          </button>{' '}
          <button onClick={handleContinue} disabled={state.selected.length === 0 || checking}>
            {checking ? 'Checking…' : 'Continue to checkout'}
          </button>
        </aside>
      </div>
    </section>
  );
}