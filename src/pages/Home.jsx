import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Can from '../components/Can';

export default function Home() {
  const { user, role, logout } = useAuth();

  return (
    <main style={{ padding: 16 }}>
      <h1>Home</h1>

      {user ? (
        <p>
          Logged in as <strong>{user.name}</strong> ({role}){' '}
          <button onClick={logout}>Logout</button>
        </p>
      ) : (
        <p>
          <Link to="/login">Login</Link>
        </p>
      )}

      <nav>
        <ul>
          <li><Link to="/tickets">My Tickets (customer only)</Link></li>
          <li><Link to="/organizer">Organizer Dashboard</Link></li>
        </ul>
      </nav>

      <Can permission="create_event">
        <p>You can see this because your role has the create_event permission.</p>
      </Can>
    </main>
  );
}