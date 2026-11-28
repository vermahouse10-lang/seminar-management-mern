import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'student' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    setErr('');
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: f });
      localStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (e) { setErr(e.message); }
  };

  return (
    <div className="card auth">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      {mode === 'register' && <input placeholder="Full name" value={f.name} onChange={set('name')} />}
      <input placeholder="Email" value={f.email} onChange={set('email')} />
      <input type="password" placeholder="Password (6+ chars)" value={f.password} onChange={set('password')} />
      {mode === 'register' && (
        <select value={f.role} onChange={set('role')}>
          <option value="student">Student</option><option value="faculty">Faculty (Guide)</option>
        </select>
      )}
      {err && <p className="error">{err}</p>}
      <button onClick={submit}>{mode === 'login' ? 'Login' : 'Create account'}</button>
      <p className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Register' : 'Have an account? Login'}
      </p>
    </div>
  );
}
