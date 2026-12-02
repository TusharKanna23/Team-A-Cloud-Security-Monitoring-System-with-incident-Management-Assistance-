import { useState } from 'react';
import { SevPill, StatusPill } from './Pills';
import { STATUSES, ASSIGNEES, playbooks } from '../data';

export default function IncidentDrawer({ incident, assignees = ASSIGNEES, onClose, onUpdate, onNote }) {
  const [note, setNote] = useState('');
  const open = Boolean(incident);

  const addNote = () => {
    const text = note.trim();
    if (!text) return;
    onNote(incident.id, text);
    setNote('');
  };

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'show' : ''}`} aria-hidden={!open}>
        {incident && (
          <>
            <button className="icon-btn close" onClick={onClose} aria-label="Close">✕</button>
            <div className="row">
              <strong>{incident.id}</strong>
              <SevPill value={incident.sev} />
              <StatusPill value={incident.status} />
            </div>
            <h2>{incident.title}</h2>
            <p className="muted">{incident.desc || 'No description provided.'}</p>

            <div className="row">
              <div className="field" style={{ flex: 1 }}>
                <label htmlFor="dStatus">Status</label>
                <select id="dStatus" value={incident.status}
                  onChange={(e) => onUpdate(incident.id, { status: e.target.value }, `Status changed to ${e.target.value}`)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label htmlFor="dAssign">Assignee</label>
                <select id="dAssign" value={incident.assignee}
                  onChange={(e) => onUpdate(incident.id, { assignee: e.target.value }, `Assigned to ${e.target.value}`)}>
                  {assignees.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <h3>Response assistant · {incident.category}</h3>
            <div className="assist">
              <strong>Recommended playbook</strong>
              <ol>{(playbooks[incident.category] || playbooks.Misconfiguration).map((s) => <li key={s}>{s}</li>)}</ol>
            </div>

            <h3>Activity timeline</h3>
            <ul className="timeline">
              {[...incident.timeline].reverse().map((t, idx) => (
                <li key={idx}>{t.text}<small>{t.t.toLocaleString()}</small></li>
              ))}
            </ul>

            <div className="note-form">
              <input value={note} maxLength={200} placeholder="Add a note…"
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addNote()} />
              <button className="btn primary" onClick={addNote}>Add</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
