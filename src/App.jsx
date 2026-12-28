import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import SeatSelection from './pages/SeatSelection';
import Checkout from './pages/Checkout';
import MyTickets from './pages/MyTickets';
import Login from './pages/Login';
import AccessDenied from './pages/AccessDenied';
import Dashboard from './pages/organizer/Dashboard';
import CreateListing from './pages/organizer/CreateListing';
import NotFound from './pages/NotFound';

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
          <Route path="/events/:id/checkout" element={<Checkout />} />
          <Route path="/tickets" element={<MyTickets />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['organizer', 'admin']} />}>
          <Route path="/organizer" element={<Dashboard />} />
          <Route path="/organizer/new" element={<CreateListing />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}