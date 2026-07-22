// AI-EDITABLE — shared app layout: top navbar + page header + content area.
export default function Layout({ nav = [], active, onNavigate, title, actions, children }) {
  return (
    <div className="layout">
      <header className="navbar">
        <div className="nav-brand">
          <span className="nav-logo">PV</span>
          <span className="nav-name">Proper Voltage</span>
        </div>

        <nav className="nav-links">
          {nav.map((item) => (
            <button
              key={item.id}
              className={`nav-link${item.id === active ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-right">
          <span className="nav-env">Prototype · mock data</span>
          <span className="avatar">MK</span>
        </div>
      </header>

      <div className="main">
        <header className="pagehead">
          <h1 className="pagehead-title">{title}</h1>
          {actions ? <div className="pagehead-actions">{actions}</div> : null}
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}
