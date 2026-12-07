import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const result = login(form.email.trim(), form.password);
    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    const from = location.state?.from?.pathname;
    if (from) navigate(from, { replace: true });
    else if (result.user.role === 'customer') navigate('/', { replace: true });
    else navigate('/organizer', { replace: true });
  };

  return (
    <main style={{ maxWidth: 400, margin: '40px auto', padding: 16 }}>
      <h1>Login</h1>

      {serverError && (
        <p role="alert" style={{ color: 'crimson' }}>
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: 12 }}>
          <label htmlFor="email">Email</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            style={{ width: '100%', padding: 8 }}
          />
          {errors.email && (
            <span id="email-error" role="alert" style={{ color: 'crimson' }}>
              {errors.email}
            </span>
          )}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label htmlFor="password">Password</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
            style={{ width: '100%', padding: 8 }}
          />
          {errors.password && (
            <span id="password-error" role="alert" style={{ color: 'crimson' }}>
              {errors.password}
            </span>
          )}
        </div>

        <button type="submit" style={{ padding: '8px 16px' }}>
          Sign in
        </button>
      </form>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 16 }}>Demo accounts</h2>
        <ul>
          <li>Customer: customer@test.com / cust123</li>
          <li>Organizer: organizer@test.com / org123</li>
          <li>Admin: admin@test.com / admin123</li>
        </ul>
      </section>
    </main>
  );
}