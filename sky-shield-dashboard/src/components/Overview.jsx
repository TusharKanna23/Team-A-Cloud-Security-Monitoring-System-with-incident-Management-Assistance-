import { useMemo } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { SEVS } from '../data';
import { rel } from '../utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);
ChartJS.defaults.font.family = 'Inter, sans-serif';

const POSTURE = [['Identity & access', 78], ['Data protection', 86], ['Network security', 72], ['Logging & monitoring', 93]];
const PENALTY = { Critical: 8, High: 5, Medium: 2, Low: 1 };

export default function Overview({ alerts, incidents }) {
  const openInc = incidents.filter((i) => i.status !== 'Resolved');
  const resolved = incidents.length - openInc.length;
  const critical = alerts.filter((a) => a.sev === 'Critical').length;
  const score = Math.max(40, 100 - alerts.reduce((s, a) => s + PENALTY[a.sev], 0));

  const kpis = [
    ['Active alerts', alerts.length, 'across monitored accounts', '#2f5bea'],
    ['Critical alerts', critical, 'require immediate action', '#d92d3a'],
    ['Open incidents', openInc.length, `${resolved} resolved`, '#7a3ed1'],
    ['Mean time to respond', '14 min', '▼ 22% vs last week', '#2c9a5f'],
  ];

  const hours = useMemo(
    () => Array.from({ length: 12 }, (_, i) => `${(new Date().getHours() - 11 + i + 24) % 24}:00`),
    []
  );

  const trendData = {
    labels: hours,
    datasets: [
      { label: 'Alerts', data: [4, 6, 3, 8, 5, 9, 7, 6, 11, 8, 10, 8], borderColor: '#2f5bea', backgroundColor: '#2f5bea22', fill: true, tension: 0.35 },
      { label: 'Critical', data: [0, 1, 0, 2, 1, 1, 0, 2, 3, 1, 2, 2], borderColor: '#d92d3a', tension: 0.35 },
    ],
  };
  const trendOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
    scales: { y: { beginAtZero: true, grid: { color: '#eef1f6' } }, x: { grid: { display: false } } },
  };

  const sevData = {
    labels: SEVS,
    datasets: [{
      data: SEVS.map((s) => alerts.filter((a) => a.sev === s).length),
      backgroundColor: ['#d92d3a', '#ef7b1a', '#e6b100', '#2c9a5f'],
      borderWidth: 0,
    }],
  };
  const sevOptions = { responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom' } } };

  return (
    <section className="view active">
      <div className="kpis">
        {kpis.map(([label, value, sub, color]) => (
          <div className="kpi" key={label} style={{ '--c': color }}>
            <small>{label}</small>
            <div className="val">{value}</div>
            <div className="sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid two">
        <div className="card">
          <h2>Alert trend (last 12 hours)</h2>
          <div className="chart-wrap"><Line data={trendData} options={trendOptions} /></div>
        </div>
        <div className="card">
          <h2>Alerts by severity</h2>
          <div className="chart-wrap"><Doughnut data={sevData} options={sevOptions} /></div>
        </div>
      </div>

      <div className="grid two">
        <div className="card">
          <h2>Security posture score</h2>
          <div className="score-wrap">
            <div className="score" data-v={score} style={{ '--deg': `${score * 3.6}deg` }}>{score}</div>
            <p className="muted">Based on open alerts, misconfigurations and patch status across connected accounts.</p>
          </div>
          {POSTURE.map(([name, v]) => (
            <div className="bar-row" key={name}>
              <span>{name}</span>
              <div className="bar"><i style={{ width: `${v}%` }} /></div>
              <b>{v}%</b>
            </div>
          ))}
        </div>

        <div className="card">
          <h2>Latest alerts</h2>
          <ul className="feed">
            {alerts.slice(0, 5).map((a) => (
              <li key={a.id} onClick={() => (window.location.hash = '#alerts')}>
                <span className={`dot ${a.sev}`} />
                <div>
                  <strong>{a.title}</strong>
                  <small>{a.resource} · {a.provider} · {rel(a.time)}</small>
                </div>
              </li>
            ))}
            {alerts.length === 0 && <li className="muted">No alerts for this provider.</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}
