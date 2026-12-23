import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import PasswordInput from '../components/PasswordInput';

export default function Password() {
  const { token } = useParams(); // present only on the reset link
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.target)), token };
    try {
      const { data } = await api.post(token ? '/password/reset' : '/password/forgot', body);
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data.message || 'Something went wrong');
    }
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>{token ? 'New password' : 'Forgot password'}</h1>
      {token
        ? <PasswordInput name="password" placeholder="New password (8+)" minLength={8} required />
        : <input name="email" type="email" placeholder="Your email" required />}
      <button>Submit</button>
      <p role="status">{msg}</p>
      <a href="/">Back to login</a>
    </form>
  );
}