import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import SeatSelection from './pages/SeatSelection';
import Login from './pages/Login';
import AccessDenied from './pages/AccessDenied';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route path="/events/:id/seats" element={<SeatSelection />} />
          <Route path="/events/:id/checkout" element={<h1>Checkout (coming next)</h1>} />
          <Route path="/tickets" element={<h1>My Tickets</h1>} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['organizer', 'admin']} />}>
          <Route path="/organizer" element={<h1>Organizer Dashboard</h1>} />
          <Route path="/organizer/new" element={<h1>Create Listing</h1>} />
        </Route>
      </Route>
    </Routes>
  );
}