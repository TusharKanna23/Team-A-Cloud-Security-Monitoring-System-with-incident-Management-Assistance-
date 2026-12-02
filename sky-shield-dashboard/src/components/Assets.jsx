import { assets } from '../data';

export default function Assets({ provider }) {
  const list = assets.filter((a) => provider === 'all' || a.provider === provider);
  return (
    <section className="view active">
      <div className="grid three">
        {list.map((a) => (
          <div className="card asset" key={a.provider}>
            <h3>{a.provider}<span className="pill st-Open">{a.accounts} accounts</span></h3>
            <p className="meta">{a.regions} regions monitored</p>
            <dl>
              <dt>Resources</dt><dd>{a.resources.toLocaleString()}</dd>
              <dt>Misconfigurations</dt><dd>{a.misconfig}</dd>
              <dt>Compliance</dt><dd>{a.compliance}%</dd>
            </dl>
            <div className="bar" style={{ marginTop: 14 }}><i style={{ width: `${a.compliance}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}
