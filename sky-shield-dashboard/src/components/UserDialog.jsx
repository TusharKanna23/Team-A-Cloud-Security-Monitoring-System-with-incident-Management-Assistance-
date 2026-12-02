import { useEffect, useRef, useState } from 'react';
import { ROLES } from '../people';

const empty = { name: '', email: '', role: 'Security Analyst', status: 'Active', teamId: '' };

export default function UserDialog({ open, user, teams, onClose, onSave }) {
  const ref = useRef(null);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    const d = ref.current;
    if (open) { setForm(user ? { ...user } : empty); if (!d.open) d.showModal(); }
    if (!open && d.open) d.close();
  }, [open, user]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    onSave({ ...form, name: form.name.trim(), email: form.email.trim() });
  };

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{user ? 'Edit user' : 'Add user'}</h2>
        <label>Full name<input value={form.name} onChange={set('name')} required maxLength={60} /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
        <label>Role
          <select value={form.role} onChange={set('role')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label>Team
          <select value={form.teamId} onChange={set('teamId')}>
            <option value="">No team</option>
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label>Status
          <select value={form.status} onChange={set('status')}><option>Active</option><option>Inactive</option></select>
        </label>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">{user ? 'Save changes' : 'Add user'}</button>
        </div>
      </form>
    </dialog>
  );
}
