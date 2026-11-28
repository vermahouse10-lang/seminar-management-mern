import { useEffect, useState } from 'react';
import { api } from './api.js';
import Auth from './Auth.jsx';
import Student from './Student.jsx';
import Faculty from './Faculty.jsx';
import Coordinator from './Coordinator.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api('/auth/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  if (loading) return <p className="center">Loading…</p>;
  if (!user) return <Auth onLogin={setUser} />;

  const Dashboard = { student: Student, faculty: Faculty, coordinator: Coordinator }[user.role];
  return (
    <>
      <header>
        <h1>Seminar Management System</h1>
        <span>{user.name} ({user.role}) <button onClick={logout}>Logout</button></span>
      </header>
      <main><Dashboard user={user} /></main>
    </>
  );
}
