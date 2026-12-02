const I = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  alerts: <><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 01-3.4 0" /></>,
  incidents: <><path d="M4 22V4" /><path d="M4 4h13l-2 4 2 4H4" /></>,
  assets: <path d="M18 10h-1.3A6 6 0 106 14.2 4.5 4.5 0 007.5 20H18a5 5 0 000-10z" />,
  logs: <><path d="M4 6h16M4 12h16M4 18h10" /></>,
  reports: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  users: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8" /></>,
};

const groups = [
  ['Monitor', [['overview', 'Overview'], ['alerts', 'Security Alerts'], ['incidents', 'Incidents'], ['assets', 'Cloud Assets'], ['logs', 'Log Management']]],
  ['Insights', [['reports', 'Reports']]],
  ['Administration', [['users', 'Users & Teams']]],
];

export default function Sidebar({ view, open, alertCount, incidentCount, lastSync }) {
  const badge = { alerts: alertCount, incidents: incidentCount };
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
        <span>Sky Shield</span>
      </div>
      <nav className="nav" aria-label="Main">
        {groups.map(([label, items]) => (
          <div key={label}>
            <div className="nav-label">{label}</div>
            {items.map(([id, text]) => (
              <a key={id} href={`#${id}`} className={`nav-item ${view === id ? 'active' : ''}`} aria-current={view === id ? 'page' : undefined}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[id]}</svg>
                {text}
                {badge[id] !== undefined && <span className="badge">{badge[id]}</span>}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="status-dot" />
        <div>
          <strong>Monitoring active</strong>
          <small>Last sync: {lastSync.toLocaleTimeString()}</small>
        </div>
      </div>
    </aside>
  );
}
