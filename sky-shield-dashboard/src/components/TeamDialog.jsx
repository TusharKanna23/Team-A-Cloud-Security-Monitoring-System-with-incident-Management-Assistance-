import { useEffect, useRef, useState } from 'react';

const empty = { name: '', lead: '', description: '' };

export default function TeamDialog({ open, team, users, onClose, onSave }) {
  const ref = useRef(null);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    const d = ref.current;
    if (open) { setForm(team ? { ...team } : empty); if (!d.open) d.showModal(); }
    if (!open && d.open) d.close();
  }, [open, team]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({ ...form, name: form.name.trim(), description: form.description.trim() });
  };

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{team ? 'Edit team' : 'Create team'}</h2>
        <label>Team name<input value={form.name} onChange={set('name')} required maxLength={50} /></label>
        <label>Team lead
          <select value={form.lead} onChange={set('lead')}>
            <option value="">No lead</option>
            {users.filter((u) => u.status === 'Active').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <label>Description<textarea rows={3} value={form.description} onChange={set('description')} /></label>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">{team ? 'Save changes' : 'Create team'}</button>
        </div>
      </form>
    </dialog>
  );
}
