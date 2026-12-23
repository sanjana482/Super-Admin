import { useState } from 'react';
import api from '../api';
import PasswordInput from './PasswordInput';

export default function AddUser({ onClose, onDone }) {
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const { data } = await api.post('/users', Object.fromEntries(new FormData(e.target)));
      onDone(data.message);
    } catch (err) {
      setError(err.response?.data.message || 'Something went wrong');
    }
  }

  return (
    <div className="overlay">
      <form className="drawer" onSubmit={submit}>
        <h2>Add user</h2>
        <input name="fname" placeholder="First name" required />
        <input name="lname" placeholder="Last name" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="username" placeholder="Username" required />
        <PasswordInput name="password" placeholder="Password (8+)" minLength={8} required />
        <select name="role">
          <option value="user">User</option>
          <option value="superadmin">Super Admin</option>
        </select>
        <p role="alert">{error}</p>
        <button>Save user</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </form>
    </div>
  );
}