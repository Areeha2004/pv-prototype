// AI-EDITABLE — content card with optional title and header actions.
// Also exports StatCard for KPI tiles.
export default function Card({ title, actions, children, className = '' }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || actions) && (
        <header className="card-header">
          {title && <h2 className="card-title">{title}</h2>}
          {actions && <div className="card-actions">{actions}</div>}
        </header>
      )}
      <div className="card-body">{children}</div>
    </section>
  )
}

export function StatCard({ label, value, delta, tone = 'neutral' }) {
  return (
    <section className="card stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {delta != null && <span className={`stat-delta stat-${tone}`}>{delta}</span>}
    </section>
  )
}
