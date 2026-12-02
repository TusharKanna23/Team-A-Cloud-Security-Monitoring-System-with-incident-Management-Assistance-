import { useState } from 'react';
import { SevPill, StatusPill } from './Pills';
import { STATUSES } from '../data';
import { rel } from '../utils';

export default function Incidents({ incidents, onOpen }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const rows = incidents.filter(
    (i) => (status === 'all' || i.status === status) && (i.title + i.id).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="view active">
      <div className="toolbar">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search incidents…" />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card table-card">
        <table>
          <thead>
            <tr><th>ID</th><th>Title</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Opened</th></tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="click" onClick={() => onOpen(i.id)}>
                <td><strong>{i.id}</strong></td>
                <td>{i.title}</td>
                <td><SevPill value={i.sev} /></td>
                <td><StatusPill value={i.status} /></td>
                <td>{i.assignee}</td>
                <td>{rel(i.opened)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="empty">No incidents found.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
