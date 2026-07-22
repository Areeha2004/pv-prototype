// AI-EDITABLE — shared app layout: sidebar navigation + topbar + content area.
import { useState } from 'react'

export default function Layout({ nav = [], active, onNavigate, title, children }) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="layout">
      <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
        <div className="sidebar-brand">
          <span className="sidebar-logo">PV</span>
          <span>Proper Voltage</span>
        </div>
        <button
          className="sidebar-collapse"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="sidebar-icon">{collapsed ? '»' : '«'}</span>
          <span>Collapse</span>
        </button>
        <nav className="sidebar-nav">
          {nav.map((item) => (
            <button
              key={item.id}
              className={`sidebar-link${item.id === active ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">Prototype · mock data</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1 className="topbar-title">{title}</h1>
          <div className="topbar-user">
            <span className="avatar">MK</span>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}
