export default function Topbar({ title, provider, onProvider, onMenu, onNew, theme, onTheme }) {
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Toggle menu">☰</button>
      <h1>{title}</h1>
      <div className="topbar-right">
        <select value={provider} onChange={(e) => onProvider(e.target.value)} aria-label="Cloud provider">
          <option value="all">All providers</option>
          <option>AWS</option>
          <option>Azure</option>
          <option>GCP</option>
        </select>
        <button className="icon-btn" onClick={onTheme} aria-label="Switch light or dark theme" title="Switch theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button className="btn primary" onClick={onNew}>+ New Incident</button>
        <div className="user-chip" title="Signed in">
          <div className="avatar">SA</div>
          <span><strong>Security Admin</strong><small>Admin</small></span>
        </div>
      </div>
    </header>
  );
}
