import { useMemo, useState } from 'react';
import { SevPill, StatusPill } from './Pills';
import { SEVS, STATUSES, assets } from '../data';

const TYPES = [
  ['summary', 'Executive summary'],
  ['incidents', 'Incident report'],
  ['alerts', 'Alert report'],
  ['users', 'Users & teams report'],
];
const PERIODS = [['1', 'Last 24 hours'], ['7', 'Last 7 days'], ['30', 'Last 30 days']];

const count = (list, key, value) => list.filter((x) => x[key] === value).length;
const fmt = (d) => (d ? new Date(d).toLocaleString() : '-');
// Stops spreadsheet formulas (=, +, -, @) in exported CSV cells
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};

export default function Reports({ alerts, incidents, users, teams, onToast }) {
  const [type, setType] = useState('summary');
  const [days, setDays] = useState('7');
  const [generated, setGenerated] = useState(null); // { type, days, at }

  const since = Date.now() - Number(generated?.days || days) * 86400000;
  const data = useMemo(() => ({
    alerts: alerts.filter((a) => new Date(a.time) >= since),
    incidents: incidents.filter((i) => new Date(i.opened) >= since || i.status !== 'Resolved'),
  }), [alerts, incidents, since]);

  const generate = () => { setGenerated({ type, days, at: new Date() }); onToast?.('Report generated'); };

  const download = (name, rows) => {
    const csv = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportCsv = () => {
    if (!generated) return;
    if (generated.type === 'incidents')
      download('incident-report', [['ID', 'Title', 'Severity', 'Status', 'Category', 'Assignee', 'Opened'],
        ...data.incidents.map((i) => [i.id, i.title, i.sev, i.status, i.category, i.assignee, fmt(i.opened)])]);
    else if (generated.type === 'alerts')
      download('alert-report', [['ID', 'Severity', 'Title', 'Resource', 'Provider', 'Time'],
        ...data.alerts.map((a) => [a.id, a.sev, a.title, a.resource, a.provider, fmt(a.time)])]);
    else if (generated.type === 'users')
      download('users-report', [['Name', 'Email', 'Role', 'Status', 'Team'],
        ...users.map((u) => [u.name, u.email, u.role, u.status, teams.find((t) => t.id === u.teamId)?.name || '-'])]);
  };

  const open = data.incidents.filter((i) => i.status !== 'Resolved').length;
  const title = TYPES.find(([id]) => id === generated?.type)?.[1];

  return (
    <section className="view active">
      <div className="card no-print" style={{ marginBottom: 20 }}>
        <h2>Generate a report</h2>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Report type">
            {TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <select value={days} onChange={(e) => setDays(e.target.value)} aria-label="Period">
            {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button className="btn primary" onClick={generate}>Generate</button>
          {generated && <button className="btn" onClick={() => window.print()}>Print / Save as PDF</button>}
          {generated && generated.type !== 'summary' && <button className="btn" onClick={exportCsv}>Download CSV</button>}
        </div>
      </div>

      {!generated && <p className="muted no-print">Choose a report type and press Generate.</p>}

      {generated && (
        <div className="card report-sheet">
          <div className="report-head">
            <div>
              <h2 style={{ fontSize: 22, marginBottom: 4 }}>{title}</h2>
              <p className="muted">Period: last {generated.days === '1' ? '24 hours' : generated.days + ' days'} - generated {fmt(generated.at)}</p>
            </div>
            <div className="logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
              Sky Shield
            </div>
          </div>

          {generated.type === 'summary' && (
            <>
              <div className="kpis">
                <div className="kpi" style={{ '--c': 'var(--crit)' }}><small>Critical alerts</small><div className="val">{count(data.alerts, 'sev', 'Critical')}</div></div>
                <div className="kpi" style={{ '--c': 'var(--high)' }}><small>Total alerts</small><div className="val">{data.alerts.length}</div></div>
                <div className="kpi" style={{ '--c': 'var(--brand)' }}><small>Open incidents</small><div className="val">{open}</div></div>
                <div className="kpi" style={{ '--c': 'var(--low)' }}><small>Resolved</small><div className="val">{count(data.incidents, 'status', 'Resolved')}</div></div>
              </div>
              <h2>Incidents by severity</h2>
              <table><tbody>{SEVS.map((s) => <tr key={s}><td><SevPill value={s} /></td><td>{count(data.incidents, 'sev', s)}</td></tr>)}</tbody></table>
              <h2 style={{ marginTop: 20 }}>Cloud posture</h2>
              <table>
                <thead><tr><th>Provider</th><th>Resources</th><th>Misconfigurations</th><th>Compliance</th></tr></thead>
                <tbody>{assets.map((a) => <tr key={a.provider}><td>{a.provider}</td><td>{a.resources}</td><td>{a.misconfig}</td><td>{a.compliance}%</td></tr>)}</tbody>
              </table>
            </>
          )}

          {generated.type === 'incidents' && (
            <table>
              <thead><tr><th>ID</th><th>Title</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Opened</th></tr></thead>
              <tbody>
                {data.incidents.map((i) => (
                  <tr key={i.id}><td>{i.id}</td><td>{i.title}</td><td><SevPill value={i.sev} /></td><td><StatusPill value={i.status} /></td><td>{i.assignee}</td><td>{fmt(i.opened)}</td></tr>
                ))}
                {data.incidents.length === 0 && <tr><td colSpan="6" className="empty">No incidents in this period.</td></tr>}
              </tbody>
            </table>
          )}

          {generated.type === 'alerts' && (
            <table>
              <thead><tr><th>ID</th><th>Severity</th><th>Title</th><th>Resource</th><th>Provider</th><th>Time</th></tr></thead>
              <tbody>
                {data.alerts.map((a) => (
                  <tr key={a.id}><td>{a.id}</td><td><SevPill value={a.sev} /></td><td>{a.title}</td><td>{a.resource}</td><td>{a.provider}</td><td>{fmt(a.time)}</td></tr>
                ))}
                {data.alerts.length === 0 && <tr><td colSpan="6" className="empty">No alerts in this period.</td></tr>}
              </tbody>
            </table>
          )}

          {generated.type === 'users' && (
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Team</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.status}</td><td>{teams.find((t) => t.id === u.teamId)?.name || '-'}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
