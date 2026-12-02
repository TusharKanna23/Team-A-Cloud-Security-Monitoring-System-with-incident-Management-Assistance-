import { useState } from 'react';
import { SevPill } from './Pills';
import { rel } from '../utils';

export default function Alerts({ alerts, onEscalate }) {
  const [query, setQuery] = useState('');
  const [sev, setSev] = useState('all');

  const rows = alerts.filter(
    (a) => (sev === 'all' || a.sev === sev) && (a.title + a.resource + a.id).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="view active">
      <div className="toolbar">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search alerts, resources, sources…" />
        <select value={sev} onChange={(e) => setSev(e.target.value)}>
          <option value="all">All severities</option>
          <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
      </div>
      <div className="card table-card">
        <table>
          <thead>
            <tr><th>Severity</th><th>Alert</th><th>Resource</th><th>Provider</th><th>Time</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td><SevPill value={a.sev} /></td>
                <td><strong>{a.title}</strong><br /><small className="muted">{a.id}</small></td>
                <td>{a.resource}</td>
                <td>{a.provider}</td>
                <td>{rel(a.time)}</td>
                <td><button className="btn sm" onClick={() => onEscalate(a)}>Escalate</button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="empty">No alerts match your filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
