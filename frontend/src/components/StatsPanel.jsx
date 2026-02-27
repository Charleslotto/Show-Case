/**
 * Key metrics grid — displays labelled stat values.
 * Props: { stats: [{ label, value, suffix? }] }
 */
export default function StatsPanel({ stats = [] }) {
  return (
    <div className="stats-panel">
      {stats.map((s, i) => (
        <div key={i} className="stat-item">
          <span className="stat-label">{s.label}</span>
          <span className="stat-value">
            {s.value ?? "—"}
            {s.suffix && <span className="stat-suffix">{s.suffix}</span>}
          </span>
        </div>
      ))}

      <style>{`
        .stats-panel {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 12px;
        }
        .stat-item {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .stat-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--text-muted);
          font-weight: 600;
        }
        .stat-value {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .stat-suffix {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-left: 4px;
          font-weight: 400;
        }
      `}</style>
    </div>
  );
}
