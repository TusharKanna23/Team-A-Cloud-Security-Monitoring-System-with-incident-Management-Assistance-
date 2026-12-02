import { useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../data';

const empty = { title: '', severity: 'Medium', category: CATEGORIES[0], desc: '' };

export default function NewIncidentDialog({ open, onClose, onCreate }) {
  const ref = useRef(null);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onCreate({ ...form, title: form.title.trim(), desc: form.desc.trim() });
    setForm(empty);
  };

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>Create incident</h2>
        <label>Title<input value={form.title} onChange={set('title')} required maxLength={100} /></label>
        <label>Severity
          <select value={form.severity} onChange={set('severity')}>
            <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
          </select>
        </label>
        <label>Category
          <select value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Description<textarea rows={3} value={form.desc} onChange={set('desc')} /></label>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">Create</button>
        </div>
      </form>
    </dialog>
  );
}
