import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const MOCK_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@test.com', password: 'admin123', role: 'admin' },
  { id: 2, name: 'Organizer', email: 'organizer@test.com', password: 'org123', role: 'organizer' },
  { id: 3, name: 'Customer', email: 'customer@test.com', password: 'cust123', role: 'customer' },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('auth_user')) ?? null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem('auth_user', JSON.stringify(user));
    else localStorage.removeItem('auth_user');
  }, [user]);

  const login = (email, password) => {
    const found = MOCK_USERS.find(
      (u) => u.email === email && u.password === password
    );
    if (!found) return { ok: false, error: 'Invalid email or password' };
    const safeUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    };
    setUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};