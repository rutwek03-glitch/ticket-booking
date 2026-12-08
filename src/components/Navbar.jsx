import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Can from './Can';

const linkStyle = ({ isActive }) => ({
  marginRight: 16,
  fontWeight: isActive ? 'bold' : 'normal',
});

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={{ padding: '12px 16px', borderBottom: '1px solid #ccc' }}>
      <nav aria-label="Main navigation" style={{ display: 'flex', alignItems: 'center' }}>
        <NavLink to="/" end style={linkStyle}>🎟️ Home</NavLink>

        <Can permission="view_my_tickets">
          <NavLink to="/tickets" style={linkStyle}>My Tickets</NavLink>
        </Can>

        <Can permission="view_sales">
          <NavLink to="/organizer" end style={linkStyle}>Dashboard</NavLink>
        </Can>

        <Can permission="create_event">
          <NavLink to="/organizer/new" style={linkStyle}>Create Listing</NavLink>
        </Can>

        <span style={{ marginLeft: 'auto' }}>
          {user ? (
            <>
              {user.name} ({role}){' '}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </span>
      </nav>
    </header>
  );
}