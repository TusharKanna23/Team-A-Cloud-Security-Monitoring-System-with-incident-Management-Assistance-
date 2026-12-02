import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Overview from './components/Overview';
import Alerts from './components/Alerts';
import Incidents from './components/Incidents';
import Assets from './components/Assets';
import UsersTeams from './components/UsersTeams';
import Reports from './components/Reports';
import LogManagement from './components/LogManagement';
import IncidentDrawer from './components/IncidentDrawer';
import NewIncidentDialog from './components/NewIncidentDialog';
import Toast from './components/Toast';
import { initialAlerts, initialIncidents, sampleAlerts } from './data';
import { initialUsers, initialTeams } from './people';
import { categoryFor } from './utils';

const TITLES = {
  overview: 'Overview',
  alerts: 'Security Alerts',
  incidents: 'Incident Management',
  assets: 'Cloud Assets',
  users: 'Users & Teams',
  logs: 'Log Management',
  reports: 'Reports',
};
const readView = () => {
  const v = window.location.hash.slice(1);
  return TITLES[v] ? v : 'overview';
};
const activeAdminCount = (list) => list.filter((u) => u.role === 'Admin' && u.status === 'Active').length;

export default function App() {
  const [view, setView] = useState(readView);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [incidents, setIncidents] = useState(initialIncidents);
  const [users, setUsers] = useState(initialUsers);
  const [teams, setTeams] = useState(initialTeams);
  const [provider, setProvider] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [lastSync, setLastSync] = useState(new Date());
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* storage blocked */ }
  }, [theme]);
  const counters = useRef({ inc: 302, alert: 1043, user: 6, team: 4 });

  const showToast = useCallback((msg) => setToast({ msg, key: Date.now() }), []);

  // Keep the current page in sync with the URL hash (#alerts etc.)
  useEffect(() => {
    const onHash = () => { setView(readView()); setMenuOpen(false); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Escape closes the incident panel
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelectedId(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Simulated live alerts. Replace with WebSocket / polling to your real API.
  useEffect(() => {
    const timer = setInterval(() => {
      const [sev, title, resource, prov] = sampleAlerts[Math.floor(Math.random() * sampleAlerts.length)];
      const id = 'AL-' + counters.current.alert++;
      setAlerts((prev) => [{ id, sev, title, resource, provider: prov, time: new Date() }, ...prev].slice(0, 30));
      setLastSync(new Date());
      showToast(`New ${sev} alert: ${title}`);
    }, 25000);
    return () => clearInterval(timer);
  }, [showToast]);

  /* ---------- Incidents ---------- */
  const createIncident = ({ title, severity, category, desc, fromAlert }) => {
    const id = 'INC-' + counters.current.inc++;
    const now = new Date();
    const inc = {
      id, title, sev: severity, status: 'Open', assignee: 'Unassigned', category, desc, opened: now,
      timeline: [{ t: now, text: fromAlert ? `Incident created from alert ${fromAlert}` : 'Incident created' }],
    };
    setIncidents((prev) => [inc, ...prev]);
    setLastSync(new Date());
    return id;
  };

  const handleNew = (form) => {
    const id = createIncident(form);
    setDialogOpen(false);
    showToast(`${id} created`);
    window.location.hash = '#incidents';
  };

  const handleEscalate = (a) => {
    const id = createIncident({
      title: a.title, severity: a.sev, category: categoryFor(a.title),
      desc: `Resource: ${a.resource} (${a.provider})`, fromAlert: a.id,
    });
    showToast(`Escalated to ${id}`);
    setSelectedId(id);
  };

  const updateIncident = (id, patch, logText) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...patch, timeline: [...i.timeline, { t: new Date(), text: logText }] } : i))
    );
    showToast('Incident updated');
  };

  const addNote = (id, text) =>
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, timeline: [...i.timeline, { t: new Date(), text: `Note: ${text}` }] } : i))
    );

  /* ---------- Users ---------- */
  // Returns true when saved, so the dialog knows whether to close.
  const saveUser = (form) => {
    const email = form.email.trim().toLowerCase();
    if (users.some((u) => u.id !== form.id && u.email.toLowerCase() === email)) {
      showToast('A user with this email already exists');
      return false;
    }
    if (form.id) {
      const old = users.find((u) => u.id === form.id);
      const next = users.map((u) => (u.id === form.id ? { ...u, ...form, email } : u));
      if (activeAdminCount(next) === 0) {
        showToast('At least one active Admin is required');
        return false;
      }
      if (old.name !== form.name) {
        // Keep incident assignees in sync when a user is renamed
        setIncidents((prev) => prev.map((i) => (i.assignee === old.name ? { ...i, assignee: form.name } : i)));
      }
      setUsers(next);
      showToast('User updated');
      return true;
    }
    const id = 'U-' + counters.current.user++;
    setUsers((prev) => [...prev, { ...form, id, email, lastActive: null }]);
    showToast('User added');
    return true;
  };

  const toggleUser = (id) => {
    const next = users.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u));
    if (activeAdminCount(next) === 0) {
      showToast('At least one active Admin is required');
      return;
    }
    setUsers(next);
    showToast('User status updated');
  };

  const deleteUser = (id) => {
    const target = users.find((u) => u.id === id);
    const next = users.filter((u) => u.id !== id);
    if (activeAdminCount(next) === 0) {
      showToast('At least one active Admin is required');
      return;
    }
    setUsers(next);
    setTeams((prev) => prev.map((t) => (t.lead === id ? { ...t, lead: '' } : t)));
    setIncidents((prev) => prev.map((i) => (i.assignee === target.name ? { ...i, assignee: 'Unassigned' } : i)));
    showToast('User deleted');
  };

  /* ---------- Teams ---------- */
  const saveTeam = (form) => {
    if (teams.some((t) => t.id !== form.id && t.name.toLowerCase() === form.name.toLowerCase())) {
      showToast('A team with this name already exists');
      return false;
    }
    if (form.id) {
      setTeams((prev) => prev.map((t) => (t.id === form.id ? { ...t, ...form } : t)));
      showToast('Team updated');
    } else {
      const id = 'T-' + counters.current.team++;
      setTeams((prev) => [...prev, { ...form, id }]);
      showToast('Team created');
    }
    return true;
  };

  const deleteTeam = (id) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
    setUsers((prev) => prev.map((u) => (u.teamId === id ? { ...u, teamId: '' } : u)));
    showToast('Team deleted');
  };

  const filteredAlerts = alerts.filter((a) => provider === 'all' || a.provider === provider);
  const openIncidents = incidents.filter((i) => i.status !== 'Resolved').length;
  const selected = incidents.find((i) => i.id === selectedId) || null;
  const assignees = ['Unassigned', ...users.filter((u) => u.status === 'Active').map((u) => u.name)];

  return (
    <div className="app">
      <Sidebar view={view} open={menuOpen} alertCount={filteredAlerts.length} incidentCount={openIncidents} lastSync={lastSync} />

      <div className="main">
        <Topbar
          title={TITLES[view]} provider={provider} onProvider={setProvider}
          onMenu={() => setMenuOpen((o) => !o)} onNew={() => setDialogOpen(true)}
          theme={theme} onTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />
        <main className="content">
          {view === 'overview' && <Overview alerts={filteredAlerts} incidents={incidents} />}
          {view === 'alerts' && <Alerts alerts={filteredAlerts} onEscalate={handleEscalate} />}
          {view === 'incidents' && <Incidents incidents={incidents} onOpen={setSelectedId} />}
          {view === 'assets' && <Assets provider={provider} />}
          {view === 'logs' && <LogManagement provider={provider} onEscalate={handleEscalate} onToast={showToast} />}
          {view === 'reports' && <Reports alerts={alerts} incidents={incidents} users={users} teams={teams} onToast={showToast} />}
          {view === 'users' && (
            <UsersTeams
              users={users} teams={teams}
              onSaveUser={saveUser} onToggleUser={toggleUser} onDeleteUser={deleteUser}
              onSaveTeam={saveTeam} onDeleteTeam={deleteTeam}
            />
          )}
        </main>
      </div>

      <IncidentDrawer
        incident={selected} assignees={assignees}
        onClose={() => setSelectedId(null)} onUpdate={updateIncident} onNote={addNote}
      />
      <NewIncidentDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreate={handleNew} />
      <Toast toast={toast} />
    </div>
  );
}
