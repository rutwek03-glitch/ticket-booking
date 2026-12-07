import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import AccessDenied from './pages/AccessDenied';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/access-denied" element={<AccessDenied />} />

      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route path="/tickets" element={<h1>My Tickets</h1>} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['organizer', 'admin']} />}>
        <Route path="/organizer" element={<h1>Organizer Dashboard</h1>} />
      </Route>
    </Routes>
  );
}