import { useEffect, useState } from 'react';
import api from '../api';
import PasswordInput from '../components/PasswordInput';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0); // seconds left

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', Object.fromEntries(new FormData(e.target)));
      onLogin(data);
    } catch (err) {
      const data = err.response?.data;
      if (data?.retryAfter) setWait(data.retryAfter);
      else setError(data?.message || 'Cannot connect to server');
    }
  }

  const time = `${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}`;

  return (
    <form className="login" onSubmit={submit}>
      <h1>Login</h1>
      <input name="login" placeholder="Username or email" required />
      <PasswordInput name="password" placeholder="Password" required />
      <button disabled={wait > 0}>Login</button>
      <a href="/forgot">Forgot password?</a>
      <p role="alert">{wait > 0 ? `Too many wrong attempts. Try again in ${time}` : error}</p>
    </form>
  );
}