import { useEffect, useState } from 'react';
import api from '../api';
import AddUser from '../components/AddUser';

export default function Dashboard({ me }) {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false); // add user panel

  const load = () => api.get('/users').then(r => setUsers(r.data)).catch(() => setMsg('Could not load users'));
  useEffect(() => { load(); }, []);

  async function run(request) {
    try {
      const { data } = await request;
      setMsg(data.message);
      load();
    } catch (e) {
      setMsg(e.response?.data.message || 'Something went wrong');
    }
  }

  function toggle(u) {
    if (window.confirm(`Change status of ${u.username}?`)) run(api.patch(`/users/${u.id}/status`));
  }

  function remove(u) {
    if (window.confirm(`Delete ${u.username} permanently?`)) run(api.delete(`/users/${u.id}`));
  }

  const active = users.filter(u => u.is_active).length;
  const shown = users.filter(u =>
    `${u.fname} ${u.lname} ${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1>Super Admin</h1>
      <div className="stats">
        <div className="card">Total users<strong>{users.length}</strong></div>
        <div className="card">Active<strong>{active}</strong></div>
        <div className="card">Inactive<strong>{users.length - active}</strong></div>
      </div>

      <button onClick={() => { setMsg(''); setOpen(true); }}>+ Add user</button>
      <p role="status">{msg}</p>
      {open && (
        <AddUser onClose={() => setOpen(false)}
          onDone={m => { setOpen(false); setMsg(m); load(); }} />
      )}

      <section className="card">
        <h2>List of users</h2>
        <input placeholder="Search users" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="scroll">
          <table>
            <thead>
              <tr><th>#</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>{u.fname} {u.lname}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td><span className={u.is_active ? 'badge' : 'badge off'}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="actions">
                    {u.id === me.id ? 'You' : (
                      <>
                        <button onClick={() => toggle(u)}>{u.is_active ? 'Deactivate' : 'Activate'}</button>
                        <button className="danger" onClick={() => remove(u)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}