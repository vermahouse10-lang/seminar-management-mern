import { useEffect, useState } from 'react';
import { api, downloadFile } from './api.js';

export default function Faculty() {
  const [topics, setTopics] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  const load = () => { api('/topics/assigned').then(setTopics); api('/reports/my-students').then(setRows); };
  useEffect(load, []);
  const run = async (fn) => { setMsg(''); try { await fn(); load(); } catch (e) { setMsg(e.message); } };

  const decide = (id, decision) => run(() => api(`/topics/${id}/decision`, { method: 'PATCH', body: { decision } }));
  const setF = (sid, k, v) => setForm({ ...form, [sid]: { review: '1', ...form[sid], [k]: v } });
  const evaluate = (sid) => run(async () => {
    const f = { review: '1', ...form[sid] };
    await api('/evaluations', { method: 'POST', body: { studentId: sid, ...f } });
    setMsg('Evaluation saved');
  });

  return (
    <>
      {msg && <p className="error">{msg}</p>}
      <div className="card">
        <h3>Topic proposals from my students</h3>
        {topics.length === 0 && <p>No proposals yet.</p>}
        {topics.map((t) => (
          <p key={t._id}>{t.student.name}: {t.title} <span className={`badge ${t.status}`}>{t.status}</span>
            {t.status === 'pending' && <>
              {' '}<button onClick={() => decide(t._id, 'approved')}>Approve</button>
              {' '}<button className="secondary" onClick={() => decide(t._id, 'rejected')}>Reject</button>
            </>}
          </p>
        ))}
      </div>
      <div className="card">
        <h3>My students: submissions and evaluation</h3>
        {rows.length === 0 && <p>No students assigned to you yet.</p>}
        {rows.map((r) => (
          <div key={r.student.id} className="student">
            <b>{r.student.name}</b> — {r.approvedTopic || 'no approved topic'}
            <p>PPTs: {r.submissions.length === 0 ? 'none' : r.submissions.map((s) => (
              <button key={s.id} className="secondary" onClick={() => downloadFile(s.id, s.fileName)}>Review {s.review}</button>))}</p>
            <p>Marks: {r.evaluations.map((e) => `R${e.review}=${e.marks}`).join(', ') || 'none'} (total {r.totalMarks})</p>
            <div className="row">
              <select value={form[r.student.id]?.review || '1'} onChange={(e) => setF(r.student.id, 'review', e.target.value)}>
                <option value="1">Review 1</option><option value="2">Review 2</option><option value="3">Review 3</option>
              </select>
              <input type="number" min="0" max="100" placeholder="Marks" onChange={(e) => setF(r.student.id, 'marks', e.target.value)} />
              <input placeholder="Feedback" onChange={(e) => setF(r.student.id, 'feedback', e.target.value)} />
              <button onClick={() => evaluate(r.student.id)}>Save</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
