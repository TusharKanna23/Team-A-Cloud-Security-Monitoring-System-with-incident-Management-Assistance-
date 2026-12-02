import { useState } from 'react';
import UserDialog from './UserDialog';
import TeamDialog from './TeamDialog';
import { initials, rel } from '../utils';

export default function UsersTeams({ users, teams, onSaveUser, onToggleUser, onDeleteUser, onSaveTeam, onDeleteTeam }) {
  const [tab, setTab] = useState('users');
  const [query, setQuery] = useState('');
  const [userDlg, setUserDlg] = useState({ open: false, user: null });
  const [teamDlg, setTeamDlg] = useState({ open: false, team: null });

  const teamName = (id) => teams.find((t) => t.id === id)?.name || '-';
  const rows = users.filter((u) => (u.name + u.email + u.role).toLowerCase().includes(query.toLowerCase()));

  const confirmDelete = (what, name, fn) => { if (window.confirm(`Delete ${what} "${name}"? This cannot be undone.`)) fn(); };

  return (
    <section className="view active">
      <div className="tabs" role="tablist">
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} role="tab" onClick={() => setTab('users')}>Users ({users.length})</button>
        <button className={`tab ${tab === 'teams' ? 'active' : ''}`} role="tab" onClick={() => setTab('teams')}>Teams ({teams.length})</button>
      </div>

      {tab === 'users' && (
        <>
          <div className="toolbar">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users…" aria-label="Search users" />
            <button className="btn primary push" onClick={() => setUserDlg({ open: true, user: null })}>+ Add user</button>
          </div>
          <div className="card table-card">
            <table>
              <thead><tr><th>User</th><th>Role</th><th>Team</th><th>Status</th><th>Last active</th><th /></tr></thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td><div className="user-cell"><div className="avatar-sm">{initials(u.name)}</div><div><strong>{u.name}</strong><small>{u.email}</small></div></div></td>
                    <td>{u.role}</td>
                    <td>{teamName(u.teamId)}</td>
                    <td><span className={`pill us-${u.status}`}>{u.status}</span></td>
                    <td>{u.lastActive ? rel(u.lastActive) : 'Never'}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn sm" onClick={() => setUserDlg({ open: true, user: u })}>Edit</button>
                        <button className="btn sm" onClick={() => onToggleUser(u.id)}>{u.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                        <button className="btn sm danger" onClick={() => confirmDelete('user', u.name, () => onDeleteUser(u.id))}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan="6" className="empty">No users found.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'teams' && (
        <>
          <div className="toolbar">
            <button className="btn primary push" onClick={() => setTeamDlg({ open: true, team: null })}>+ Create team</button>
          </div>
          <div className="grid three">
            {teams.map((t) => {
              const members = users.filter((u) => u.teamId === t.id);
              const lead = users.find((u) => u.id === t.lead);
              return (
                <div className="card team-card" key={t.id}>
                  <h3>{t.name}</h3>
                  <p className="meta">{t.description || 'No description'}</p>
                  <p className="lead">Lead: <strong>{lead ? lead.name : 'Not assigned'}</strong></p>
                  <div className="members">
                    {members.map((m) => <span className="chip" key={m.id}>{m.name}</span>)}
                    {members.length === 0 && <span className="muted">No members</span>}
                  </div>
                  <div className="card-actions">
                    <button className="btn sm" onClick={() => setTeamDlg({ open: true, team: t })}>Edit</button>
                    <button className="btn sm danger" onClick={() => confirmDelete('team', t.name, () => onDeleteTeam(t.id))}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <UserDialog
        open={userDlg.open} user={userDlg.user} teams={teams}
        onClose={() => setUserDlg({ open: false, user: null })}
        onSave={(f) => { if (onSaveUser(f)) setUserDlg({ open: false, user: null }); }}
      />
      <TeamDialog
        open={teamDlg.open} team={teamDlg.team} users={users}
        onClose={() => setTeamDlg({ open: false, team: null })}
        onSave={(f) => { if (onSaveTeam(f)) setTeamDlg({ open: false, team: null }); }}
      />
    </section>
  );
}
