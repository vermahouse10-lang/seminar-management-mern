import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Student() {
  const [topics, setTopics] = useState([]);
  const [evals, setEvals] = useState([]);
  const [title, setTitle] = useState('');
  const [review, setReview] = useState('2');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    api('/topics/mine').then(setTopics);
    api('/evaluations/mine').then(setEvals);
  };
  useEffect(load, []);
  const run = async (fn) => { setMsg(''); try { await fn(); load(); } catch (e) { setMsg(e.message); } };
  const approved = topics.find((t) => t.status === 'approved');

  const propose = () => run(async () => { await api('/topics', { method: 'POST', body: { title } }); setTitle(''); });
  const uploadPpt = () => run(async () => {
    const form = new FormData();
    form.append('review', review); form.append('file', file);
    await api('/submissions', { method: 'POST', form });
    setMsg(`Review ${review} PPT uploaded`);
  });

  return (
    <>
      {msg && <p className="error">{msg}</p>}
      <div className="card">
        <h3>My topics (propose up to 3, first come first served)</h3>
        {topics.map((t) => <p key={t._id}>{t.title} <span className={`badge ${t.status}`}>{t.status}</span></p>)}
        {!approved && (
          <div className="row">
            <input placeholder="Seminar topic title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <button onClick={propose}>Propose</button>
          </div>
        )}
      </div>
      {approved && (
        <div className="card">
          <h3>Upload PPT</h3>
          <div className="row">
            <select value={review} onChange={(e) => setReview(e.target.value)}>
              <option value="2">Review 2</option><option value="3">Review 3</option>
            </select>
            <input type="file" accept=".ppt,.pptx" onChange={(e) => setFile(e.target.files[0])} />
            <button disabled={!file} onClick={uploadPpt}>Upload</button>
          </div>
        </div>
      )}
      <div className="card">
        <h3>My evaluation results</h3>
        {evals.length === 0 && <p>No evaluations yet.</p>}
        {evals.map((e) => <p key={e._id}>Review {e.review}: <b>{e.marks}</b>/100 {e.feedback && `— ${e.feedback}`}</p>)}
      </div>
    </>
  );
}
