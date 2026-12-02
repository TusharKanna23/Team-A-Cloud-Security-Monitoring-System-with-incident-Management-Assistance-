import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

/* Log Management module for Sky Shield.
   - Collects logs from several (simulated) cloud sources and streams new ones in.
   - Search, filter, expand an entry, export CSV, and raise an incident from a log.
   Replace makeLog()/the interval with fetch() or a WebSocket to your real log API. */

const LEVELS = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'CRITICAL'];
const SOURCES = [
  ['CloudTrail', 'AWS'], ['VPC Flow Logs', 'AWS'], ['Azure Activity Log', 'Azure'],
  ['Entra ID Sign-ins', 'Azure'], ['GCP Audit Log', 'GCP'], ['Application', 'AWS'],
];
const TEMPLATES = [
  ['INFO', 'ConsoleLogin succeeded for {actor}'],
  ['INFO', 'API call DescribeInstances by {actor}'],
  ['DEBUG', 'Health check passed on {res}'],
  ['INFO', 'Object uploaded to {res}'],
  ['WARN', 'Security group rule changed on {res}'],
  ['WARN', 'Access key for {actor} not rotated in 90 days'],
  ['WARN', 'Multiple failed sign-ins for {actor}'],
  ['ERROR', 'AccessDenied: {actor} tried to read {res}'],
  ['ERROR', 'Unusual outbound traffic from {res}'],
  ['CRITICAL', 'Root account used without MFA'],
  ['CRITICAL', 'Public access enabled on {res}'],
];
const ACTORS = ['priya.nair', 'arjun.kumar', 'meera.sharma', 'svc-deploy', 'finance-admin', 'root'];
const RESOURCES = ['s3://customer-exports', 'vm-web-03', 'sg-0a91c2', 'db-prod-01', 'bastion-01', 'trail-main'];
const RANGES = [['15', 'Last 15 minutes'], ['60', 'Last hour'], ['360', 'Last 6 hours'], ['1440', 'Last 24 hours']];
const SEV = { CRITICAL: 'Critical', ERROR: 'High', WARN: 'Medium' };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let counter = 5000;

function makeLog(time) {
  const [level, tpl] = pick(TEMPLATES);
  const [source, provider] = pick(SOURCES);
  const actor = pick(ACTORS);
  const res = pick(RESOURCES);
  const ip = `${pick([10, 52, 34, 203, 185])}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
  return {
    id: 'LOG-' + counter++, time, level, source, provider, actor, resource: res, ip,
    message: tpl.replace('{actor}', actor).replace('{res}', res),
  };
}
const seed = () => Array.from({ length: 220 }, () => makeLog(new Date(Date.now() - Math.random() * 86400000)))
  .sort((a, b) => b.time - a.time);

const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return '"' + s.replace(/"/g, '""') + '"';
};

export default function LogManagement({ provider, onEscalate, onToast }) {
  const [logs, setLogs] = useState(seed);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('all');
  const [source, setSource] = useState('all');
  const [range, setRange] = useState('1440');
  const [live, setLive] = useState(true);
  const [open, setOpen] = useState(null);
  const [limit, setLimit] = useState(50);
  const [retention, setRetention] = useState('30');
  const liveRef = useRef(live);
  liveRef.current = live;

  // Live stream: a new log arrives every few seconds (simulated)
  useEffect(() => {
    const t = setInterval(() => {
      if (liveRef.current) setLogs((prev) => [makeLog(new Date()), ...prev].slice(0, 1000));
    }, 3500);
    return () => clearInterval(t);
  }, []);

  const rows = useMemo(() => {
    const since = Date.now() - Number(range) * 60000;
    const needle = q.trim().toLowerCase();
    return logs.filter((l) =>
      l.time >= since &&
      (provider === 'all' || l.provider === provider) &&
      (level === 'all' || l.level === level) &&
      (source === 'all' || l.source === source) &&
      (!needle || `${l.message} ${l.actor} ${l.resource} ${l.ip} ${l.id}`.toLowerCase().includes(needle)));
  }, [logs, q, level, source, range, provider]);

  const counts = useMemo(() => LEVELS.map((lv) => [lv, rows.filter((l) => l.level === lv).length]), [rows]);

  // 24 buckets for the histogram, covering the selected range
  const bars = useMemo(() => {
    const span = Number(range) * 60000, n = 24, start = Date.now() - span;
    const b = Array.from({ length: n }, () => ({ all: 0, bad: 0 }));
    rows.forEach((l) => {
      const i = Math.min(n - 1, Math.floor(((l.time - start) / span) * n));
      if (i >= 0) { b[i].all++; if (l.level === 'ERROR' || l.level === 'CRITICAL') b[i].bad++; }
    });
    return b;
  }, [rows, range]);
  const max = Math.max(1, ...bars.map((b) => b.all));

  const exportCsv = () => {
    const head = ['ID', 'Time', 'Level', 'Source', 'Provider', 'Actor', 'Resource', 'IP', 'Message'];
    const body = rows.map((l) => [l.id, l.time.toISOString(), l.level, l.source, l.provider, l.actor, l.resource, l.ip, l.message]);
    const csv = '﻿' + [head, ...body].map((r) => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `skyshield-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    onToast?.(`${rows.length} log entries exported`);
  };

  const raise = (l) => onEscalate({ id: l.id, sev: SEV[l.level], title: l.message, resource: l.resource, provider: l.provider });
  const reset = () => { setQ(''); setLevel('all'); setSource('all'); setRange('1440'); setLimit(50); };

  return (
    <section className="view active logs">
      <style>{`
        .logs .lv{display:inline-block;min-width:68px;text-align:center;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:700;letter-spacing:.03em}
        .logs .lv-DEBUG{background:var(--hover);color:var(--muted)}
        .logs .lv-INFO{background:#e8edff;color:var(--brand)}
        .logs .lv-WARN{background:#fcf3d0;color:#8f6e00}
        .logs .lv-ERROR{background:#fdeedd;color:#c25e08}
        .logs .lv-CRITICAL{background:#fde8ea;color:var(--crit)}
        [data-theme=dark] .logs .lv-INFO{background:#1a2650;color:#8ea8ff}
        [data-theme=dark] .logs .lv-WARN{background:#363014;color:#f0cb4a}
        [data-theme=dark] .logs .lv-ERROR{background:#3a2a14;color:#ffa65a}
        [data-theme=dark] .logs .lv-CRITICAL{background:#3a1a20;color:#ff7b86}
        .logs .chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
        .logs .lchip{border:1px solid var(--border);background:var(--surface);border-radius:99px;padding:4px 12px;font:inherit;font-size:13px;cursor:pointer;color:var(--text)}
        .logs .lchip.on{border-color:var(--brand);background:var(--soft)}
        .logs .hist{display:flex;align-items:flex-end;gap:3px;height:90px}
        .logs .hist div{flex:1;background:var(--soft-b);border-radius:3px 3px 0 0;position:relative;min-height:2px}
        .logs .hist div i{position:absolute;left:0;right:0;bottom:0;background:var(--crit);border-radius:3px 3px 0 0}
        .logs .mono{font-family:ui-monospace,Consolas,monospace;font-size:12.5px}
        .logs .detail td{background:var(--subtle)}
        .logs .detail dl{display:grid;grid-template-columns:110px 1fr;gap:4px 12px;font-size:13px}
        .logs .detail dt{color:var(--muted)}
        .logs .livedot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34d399;margin-right:6px}
        .logs .livedot.off{background:#9aa5bd}
        .logs .toolbar{flex-wrap:wrap}
        .logs .toolbar select{width:auto;min-width:150px}
        .logs td{vertical-align:top}
        .logs .log-top{grid-template-columns:2fr 1fr}
        @media(max-width:860px){.logs .log-top{grid-template-columns:1fr}}
      `}</style>

      <div className="toolbar">
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setLimit(50); }} placeholder="Search message, user, resource, IP…" aria-label="Search logs" />
        <select value={source} onChange={(e) => setSource(e.target.value)} aria-label="Log source">
          <option value="all">All sources</option>
          {SOURCES.map(([s]) => <option key={s}>{s}</option>)}
        </select>
        <select value={range} onChange={(e) => setRange(e.target.value)} aria-label="Time range">
          {RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn" onClick={() => setLive((v) => !v)}>
          <span className={`livedot ${live ? '' : 'off'}`} />{live ? 'Live - pause' : 'Paused - resume'}
        </button>
        <button className="btn" onClick={exportCsv} disabled={!rows.length}>Export CSV</button>
        <button className="btn" onClick={reset}>Clear filters</button>
      </div>

      <div className="chips" role="group" aria-label="Filter by level">
        <button className={`lchip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>All <strong>{rows.length}</strong></button>
        {counts.map(([lv, n]) => (
          <button key={lv} className={`lchip ${level === lv ? 'on' : ''}`} onClick={() => setLevel(level === lv ? 'all' : lv)}>{lv} <strong>{n}</strong></button>
        ))}
      </div>

      <div className="grid two log-top">
        <div className="card">
          <h2>Log volume <span className="muted" style={{ fontWeight: 400 }}>(red = errors and critical)</span></h2>
          <div className="hist" aria-label="Log volume over time">
            {bars.map((b, i) => (
              <div key={i} style={{ height: `${(b.all / max) * 100}%` }} title={`${b.all} logs, ${b.bad} errors`}>
                <i style={{ height: b.all ? `${(b.bad / b.all) * 100}%` : 0 }} />
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>Retention</h2>
          <p className="muted" style={{ marginBottom: 10 }}>How long logs are kept before deletion.</p>
          <select value={retention} onChange={(e) => { setRetention(e.target.value); onToast?.(`Retention set to ${e.target.value} days`); }} aria-label="Retention period">
            {['7', '30', '90', '365'].map((d) => <option key={d} value={d}>{d} days</option>)}
          </select>
          <p className="note">Demo setting. In production this is enforced by your log storage (e.g. S3 lifecycle rule).</p>
        </div>
      </div>

      <div className="card table-card">
        <table>
          <thead><tr><th>Time</th><th>Level</th><th>Source</th><th>Message</th><th>Actor</th></tr></thead>
          <tbody>
            {rows.slice(0, limit).map((l) => (
              <Fragment key={l.id}>
                <tr className="click" onClick={() => setOpen(open === l.id ? null : l.id)} aria-expanded={open === l.id}>
                  <td className="mono" style={{ whiteSpace: 'nowrap' }}>{l.time.toLocaleTimeString()}</td>
                  <td><span className={`lv lv-${l.level}`}>{l.level}</span></td>
                  <td>{l.source} <small className="muted">({l.provider})</small></td>
                  <td>{l.message}</td>
                  <td>{l.actor}</td>
                </tr>
                {open === l.id && (
                  <tr className="detail">
                    <td colSpan="5">
                      <dl>
                        <dt>Log ID</dt><dd className="mono">{l.id}</dd>
                        <dt>Timestamp</dt><dd className="mono">{l.time.toISOString()}</dd>
                        <dt>Resource</dt><dd className="mono">{l.resource}</dd>
                        <dt>Source IP</dt><dd className="mono">{l.ip}</dd>
                      </dl>
                      {SEV[l.level] && (
                        <button className="btn sm primary" style={{ marginTop: 10 }} onClick={() => raise(l)}>Create incident from this log</button>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {rows.length === 0 && <tr><td colSpan="5" className="empty">No logs match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <p style={{ textAlign: 'center', marginTop: 14 }}>
          <button className="btn" onClick={() => setLimit((n) => n + 50)}>Load more ({rows.length - limit} remaining)</button>
        </p>
      )}
      <p className="note">Showing {Math.min(limit, rows.length)} of {rows.length} entries. Log data is simulated for the demo.</p>
    </section>
  );
}
