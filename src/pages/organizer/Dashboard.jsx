import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { deleteEvent, fetchEvents } from '../../api/events';
import { fetchConfirmedBookings } from '../../api/bookings';
import { useAuth } from '../../context/AuthContext';
import BarChart from '../../components/BarChart';

export default function Dashboard() {
  const { user, role } = useAuth();
  const location = useLocation();
  const created = location.state?.created;

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchEvents(controller.signal), fetchConfirmedBookings()])
      .then(([evs, bks]) => {
        setEvents(evs);
        setBookings(bks);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // Derived data: never stored in state
  const stats = useMemo(() => {
    const mine = events.filter((e) => role === 'admin' || e.organizerId === user.id);
    return mine.map((ev) => {
      const evBookings = bookings.filter((b) => Number(b.eventId) === ev.id);
      const sold = evBookings.reduce((sum, b) => sum + b.seats.length, 0);
      const revenue = evBookings.reduce((sum, b) => sum + b.total, 0);
      const capacity = ev.rows * ev.cols;
      return { ev, sold, revenue, capacity, occupancy: Math.round((sold / capacity) * 100) };
    });
  }, [events, bookings, role, user.id]);

  const totals = useMemo(
    () => ({
      revenue: stats.reduce((s, x) => s + x.revenue, 0),
      sold: stats.reduce((s, x) => s + x.sold, 0),
      listings: stats.length,
    }),
    [stats]
  );

  const revenueData = useMemo(
    () => stats.map((s) => ({ label: s.ev.title, value: s.revenue })),
    [stats]
  );
  const occupancyData = useMemo(
    () => stats.map((s) => ({ label: s.ev.title, value: s.occupancy })),
    [stats]
  );

  const handleDelete = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"? This cannot be undone.`)) return;
    try {
      await deleteEvent(ev.id);
      setEvents((prev) => prev.filter((e) => e.id !== ev.id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading dashboard…</p>;

  return (
    <section>
      <h1>Sales Dashboard</h1>

      {created && (
        <p role="status" style={{ color: '#1a7f37' }}>
          Listing "{created}" was created.
        </p>
      )}
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        {[
          ['Total revenue', `₹${totals.revenue}`],
          ['Tickets sold', totals.sold],
          ['Listings', totals.listings],
        ].map(([label, value]) => (
          <div key={label} style={{ border: '1px solid #ccc', borderRadius: 8, padding: 16, minWidth: 160 }}>
            <div style={{ fontSize: 14 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 'bold' }}>{value}</div>
          </div>
        ))}
      </div>

      {stats.length === 0 ? (
        <p>No listings yet. <Link to="/organizer/new">Create your first listing</Link></p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 24 }}>
            <div style={{ flex: '1 1 300px' }}>
              <BarChart title="Revenue by listing" data={revenueData} format={(v) => `₹${v}`} />
            </div>
            <div style={{ flex: '1 1 300px' }}>
              <BarChart title="Seat occupancy" data={occupancyData} format={(v) => `${v}%`} />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
              <caption style={{ textAlign: 'left', fontWeight: 'bold', marginBottom: 8 }}>
                Ticket sales per listing
              </caption>
              <thead>
                <tr>
                  {['Listing', 'Date', 'Sold / Capacity', 'Occupancy', 'Revenue', 'Actions'].map((h) => (
                    <th key={h} scope="col" style={{ textAlign: 'left', borderBottom: '2px solid #ccc', padding: 8 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map(({ ev, sold, capacity, occupancy, revenue }) => (
                  <tr key={ev.id}>
                    <td style={{ padding: 8 }}>{ev.poster} {ev.title}</td>
                    <td style={{ padding: 8 }}>
                      {new Date(ev.showtime).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </td>
                    <td style={{ padding: 8 }}>{sold} / {capacity}</td>
                    <td style={{ padding: 8 }}>{occupancy}%</td>
                    <td style={{ padding: 8 }}>₹{revenue}</td>
                    <td style={{ padding: 8 }}>
                      <button
                        onClick={() => handleDelete(ev)}
                        disabled={sold > 0}
                        title={sold > 0 ? 'Cannot delete a listing that has bookings' : 'Delete listing'}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}