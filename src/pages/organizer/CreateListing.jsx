import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../../api/events';
import { useAuth } from '../../context/AuthContext';
import { buildPriceTiers } from '../../utils/pricing';

const INITIAL = {
  title: '',
  type: 'movie',
  poster: '🎬',
  venue: '',
  showtime: '',
  description: '',
  rows: '8',
  cols: '12',
  priceFront: '',
  priceMiddle: '',
  priceBack: '',
};

function Field({ id, label, error, children, ...inputProps }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={id}>{label}</label>
      <br />
      {children ?? (
        <input
          id={id}
          name={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          style={{ width: '100%', padding: 8 }}
          {...inputProps}
        />
      )}
      {error && (
        <span id={`${id}-error`} role="alert" style={{ color: 'crimson' }}>
          {error}
        </span>
      )}
    </div>
  );
}

export default function CreateListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const v = {};
    const rows = Number(form.rows);
    const cols = Number(form.cols);

    if (form.title.trim().length < 3) v.title = 'Title must be at least 3 characters';
    if (!form.venue.trim()) v.venue = 'Venue is required';
    if (!form.poster.trim()) v.poster = 'Add an emoji for the poster';
    if (!form.showtime) v.showtime = 'Choose a date and time';
    else if (new Date(form.showtime) <= new Date()) v.showtime = 'Date must be in the future';
    if (form.description.trim().length < 10) v.description = 'Description must be at least 10 characters';
    if (!Number.isInteger(rows) || rows < 3 || rows > 20) v.rows = 'Rows must be between 3 and 20';
    if (!Number.isInteger(cols) || cols < 4 || cols > 20) v.cols = 'Seats per row must be between 4 and 20';

    ['priceFront', 'priceMiddle', 'priceBack'].forEach((key) => {
      const p = Number(form[key]);
      if (!form[key] || !Number.isFinite(p) || p <= 0) v[key] = 'Enter a price above 0';
    });
    return v;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSaving(true);
    try {
      const rows = Number(form.rows);
      const created = await createEvent({
        type: form.type,
        title: form.title.trim(),
        poster: form.poster.trim(),
        venue: form.venue.trim(),
        showtime: form.showtime,
        description: form.description.trim(),
        rows,
        cols: Number(form.cols),
        priceTiers: buildPriceTiers(rows, [form.priceFront, form.priceMiddle, form.priceBack]),
        organizerId: user.id,
      });
      navigate('/organizer', { state: { created: created.title } });
    } catch (err) {
      setSubmitError(err.message);
      setSaving(false);
    }
  };

  return (
    <section style={{ maxWidth: 520 }}>
      <h1>Create Listing</h1>
      {submitError && <p role="alert" style={{ color: 'crimson' }}>{submitError}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <Field id="title" label="Title" value={form.title} onChange={handleChange} error={errors.title} />

        <Field id="type" label="Type">
          <select id="type" name="type" value={form.type} onChange={handleChange} style={{ padding: 8 }}>
            <option value="movie">Movie</option>
            <option value="event">Event</option>
          </select>
        </Field>

        <Field id="poster" label="Poster emoji" value={form.poster} onChange={handleChange} error={errors.poster} />
        <Field id="venue" label="Venue" value={form.venue} onChange={handleChange} error={errors.venue} />
        <Field id="showtime" label="Date and time" type="datetime-local" value={form.showtime} onChange={handleChange} error={errors.showtime} />

        <Field id="description" label="Description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'description-error' : undefined}
            style={{ width: '100%', padding: 8 }}
          />
        </Field>

        <Field id="rows" label="Number of rows (3 to 20)" type="number" value={form.rows} onChange={handleChange} error={errors.rows} />
        <Field id="cols" label="Seats per row (4 to 20)" type="number" value={form.cols} onChange={handleChange} error={errors.cols} />

        <fieldset style={{ marginBottom: 12 }}>
          <legend>Ticket prices (₹)</legend>
          <Field id="priceFront" label="Front rows" type="number" min="1" value={form.priceFront} onChange={handleChange} error={errors.priceFront} />
          <Field id="priceMiddle" label="Middle rows" type="number" min="1" value={form.priceMiddle} onChange={handleChange} error={errors.priceMiddle} />
          <Field id="priceBack" label="Back rows" type="number" min="1" value={form.priceBack} onChange={handleChange} error={errors.priceBack} />
        </fieldset>

        <button type="submit" disabled={saving} style={{ padding: '8px 16px' }}>
          {saving ? 'Saving…' : 'Create listing'}
        </button>
      </form>
    </section>
  );
}