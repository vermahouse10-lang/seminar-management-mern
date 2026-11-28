import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Coordinator() {
  const [report, setReport] = useState(null);
  const [faculty, setFaculty] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => { api('/reports/summary').then(setReport); api('/users?role=faculty').then(setFaculty); };
  useEffect(load, []);
  const run = async (fn) => { setMsg(''); try { await fn(); load(); } catch (e) { setMsg(e.message); } };

  const assign = (sid, guideId) => run(() => api(`/users/${sid}/guide`, { method: 'PATCH', body: { guideId } }));
  const remove = (sid) => window.confirm('Delete this student and all their data?') &&
    run(() => api(`/users/${sid}`, { method: 'DELETE' }));

  if (!report) return <p>Loading…</p>;
  const t = report.totals;
  return (
    <>
      {msg && <p className="error">{msg}</p>}
      <div className="card stats">
        <div><b>{t.students}</b><span>Students</span></div>
        <div><b>{t.withGuide}</b><span>With guide</span></div>
        <div><b>{t.topicApproved}</b><span>Topic approved</span></div>
        <div><b>{t.fullyEvaluated}</b><span>Fully evaluated</span></div>
      </div>
      <div className="card">
        <h3>Students: pairing and progress</h3>
        <table>
          <thead><tr><th>Student</th><th>Guide</th><th>Topic</th><th>PPTs</th><th>Marks</th><th></th></tr></thead>
          <tbody>
            {report.rows.map((r) => (
              <tr key={r.student.id}>
                <td>{r.student.name}</td>
                <td>
                  <select value={r.guide?.id || ''} onChange={(e) => assign(r.student.id, e.target.value)}>
                    <option value="">Unassigned</option>
                    {faculty.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
                  </select>
                </td>
                <td>{r.approvedTopic || '—'}</td>
                <td>{r.submissions.map((s) => `R${s.review}`).join(', ') || '—'}</td>
                <td>{r.evaluations.length ? `${r.totalMarks} (${r.evaluations.length}/3)` : '—'}</td>
                <td><button className="secondary" onClick={() => remove(r.student.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
