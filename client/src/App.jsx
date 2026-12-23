import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import api from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Password from './pages/Password';
import { UserDash, Profile } from './pages/User';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const { pathname } = useLocation();

  useEffect(() => {
    api.get('/auth/me').then(r => setUser(r.data)).catch(() => setUser(null));
  }, []);

  // forgot and reset pages work without login
  if (pathname === '/forgot' || pathname.startsWith('/reset/'))
    return (
      <Routes>
        <Route path="/forgot" element={<Password />} />
        <Route path="/reset/:token" element={<Password />} />
      </Routes>
    );

  if (user === undefined) return <p>Loading...</p>;
  if (!user) return <Login onLogin={setUser} />;

  const isAdmin = user.role === 'superadmin';
  const home = isAdmin ? '/dashboard' : '/user-dash';
  const logout = async () => { await api.post('/auth/logout'); setUser(null); };

  return (
    <div className="layout">
      <nav>
        <Link to={home}>Dashboard</Link>
        <Link to="/profile">Profile</Link>
        <button onClick={logout}>Logout</button>
      </nav>
      <main>
        <Routes>
          {isAdmin && <Route path="/dashboard" element={<Dashboard me={user} />} />}
          {!isAdmin && <Route path="/user-dash" element={<UserDash user={user} />} />}
          <Route path="/profile" element={<Profile user={user} />} />
          <Route path="*" element={<Navigate to={home} replace />} />
        </Routes>
      </main>
    </div>
  );
}