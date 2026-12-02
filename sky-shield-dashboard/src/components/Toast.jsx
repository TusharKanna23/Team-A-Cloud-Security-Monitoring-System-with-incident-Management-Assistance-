import { useEffect, useState } from 'react';

// `toast` is { msg, key }. A new key re-shows the toast for 2.6 seconds.
export default function Toast({ toast }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  return <div className={`toast ${visible ? 'show' : ''}`} role="status">{toast?.msg}</div>;
}
