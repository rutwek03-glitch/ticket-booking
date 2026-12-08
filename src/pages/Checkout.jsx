import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { fetchEventById } from '../api/events';
import { createBooking, fetchBookedSeats } from '../api/bookings';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import useCountdown from '../hooks/useCountdown';
import { getPriceForSeat, totalPrice } from '../utils/seatHelpers';

const HOLD_SECONDS = 300; // 5 minutes. Set to 20 temporarily to test expiry.

// Simulated payment. A card number ending in 0000 is declined, so you can test the error path.
const simulatePayment = (method, detail) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (method === 'card' && detail.replace(/\s/g, '').endsWith('0000')) {
        reject(new Error('Payment declined by the bank. Please try another method.'));
      } else {
        resolve({ ref: `PAY-${Date.now()}` });
      }
    }, 1500);
  });

const formatTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function Field({ id, label, error, ...inputProps }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={id}>{label}</label>
      <br />
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        style={{ width: '100%', padding: 8 }}
        {...inputProps}
      />
      {error && (
        <span id={`${id}-error`} role="alert" style={{ color: 'crimson' }}>
          {error}
        </span>
      )}
    </div>
  );
}

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { state, dispatch } = useBooking();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    method: 'upi',
    paymentDetail: '',
  });
  const [errors, setErrors] = useState({});
  const [payError, setPayError] = useState('');
  const [paying, setPaying] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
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

  const total = useMemo(
    () => (event ? totalPrice(state.selected, event.priceTiers) : 0),
    [state.selected, event]
  );

  const backToSeats = (notice) => {
    setLeaving(true);
    navigate(`/events/${id}/seats`, { state: { notice } });
  };

  const secondsLeft = useCountdown(
    HOLD_SECONDS,
    () => {
      dispatch({ type: 'CLEAR_SELECTION' });
      backToSeats('Your 5-minute hold expired. Please select your seats again.');
    },
    paying || leaving
  );

  // No selection (for example after a page refresh): go back to the seat map
  const noSelection = state.eventId !== id || state.selected.length === 0;
  if (noSelection && !leaving) return <Navigate to={`/events/${id}/seats`} replace />;

  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert" style={{ color: 'crimson' }}>{error}</p>;
  if (!event) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'method' ? { paymentDetail: '' } : {}),
    }));
  };

  const validate = () => {
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = 'Enter a valid email';
    if (!/^\d{10}$/.test(form.phone)) v.phone = 'Enter a 10-digit phone number';
    if (form.method === 'upi' && !/^[\w.-]+@[\w]+$/.test(form.paymentDetail)) {
      v.paymentDetail = 'Enter a valid UPI ID, for example name@bank';
    }
    if (form.method === 'card' && !/^\d{16}$/.test(form.paymentDetail.replace(/\s/g, ''))) {
      v.paymentDetail = 'Enter a 16-digit card number';
    }
    return v;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPayError('');

    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setPaying(true);
    try {
      // Conflict check: did someone book these seats while we were on this page?
      const latest = await fetchBookedSeats(id);
      const taken = state.selected.filter((s) => latest.includes(s));
      if (taken.length > 0) {
        dispatch({ type: 'SET_BOOKED', seats: latest });
        backToSeats(`Seat ${taken.join(', ')} was just booked by someone else. Please choose again.`);
        return;
      }

      const payment = await simulatePayment(form.method, form.paymentDetail);

      const booking = await createBooking({
        eventId: event.id,
        eventTitle: event.title,
        poster: event.poster,
        venue: event.venue,
        showtime: event.showtime,
        userId: user.id,
        seats: state.selected,
        total,
        status: 'confirmed',
        customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone },
        paymentMethod: form.method, // never store card or UPI details
        paymentRef: payment.ref,
        createdAt: new Date().toISOString(),
      });

      setLeaving(true);
      navigate('/tickets', { state: { newBookingId: booking.id } });
      dispatch({ type: 'RESET' });
    } catch (err) {
      setPayError(err.message);
      setPaying(false);
    }
  };

  return (
    <section>
      <h1>Checkout</h1>

      <p
        role="timer"
        aria-live={secondsLeft <= 60 ? 'polite' : 'off'}
        style={{ fontWeight: 'bold', color: secondsLeft <= 60 ? 'crimson' : 'inherit' }}
      >
        Seats held for {formatTime(secondsLeft)}
      </p>

      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <form onSubmit={handleSubmit} noValidate style={{ flex: '1 1 320px', maxWidth: 420 }}>
          <h2>Your details</h2>
          <Field id="name" label="Full name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
          <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
          <Field id="phone" label="Phone (10 digits)" type="tel" autoComplete="tel" inputMode="numeric" value={form.phone} onChange={handleChange} error={errors.phone} />

          <h2>Payment (simulated)</h2>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="method">Payment method</label>
            <br />
            <select id="method" name="method" value={form.method} onChange={handleChange} style={{ padding: 8 }}>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
            </select>
          </div>

          <Field
            id="paymentDetail"
            label={form.method === 'upi' ? 'UPI ID' : 'Card number (demo only, no real card)'}
            value={form.paymentDetail}
            onChange={handleChange}
            error={errors.paymentDetail}
            autoComplete="off"
          />
          {form.method === 'card' && (
            <p><small>Tip: a card number ending in 0000 is declined, so you can test the error message.</small></p>
          )}

          {payError && <p role="alert" style={{ color: 'crimson' }}>{payError}</p>}

          <button type="submit" disabled={paying} style={{ padding: '8px 16px' }}>
            {paying ? 'Processing payment…' : `Pay ₹${total}`}
          </button>
        </form>

        <aside aria-label="Order summary" style={{ border: '1px solid #ccc', borderRadius: 8, padding: 16, minWidth: 240 }}>
          <h2 style={{ marginTop: 0 }}>{event.poster} {event.title}</h2>
          <p>{event.venue}</p>
          <p>{new Date(event.showtime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <ul>
            {state.selected.map((s) => (
              <li key={s}>Seat {s}: ₹{getPriceForSeat(event.priceTiers, s)}</li>
            ))}
          </ul>
          <p><strong>Total: ₹{total}</strong></p>
        </aside>
      </div>
    </section>
  );
}