// AI-EDITABLE — top-level screen wiring for the prototype.
// Each screen is a full-bleed page (renders its own chrome). Imported screens
// are added to PAGES + renderPage() below and appear in the floating screen
// switcher (bottom-left), which only shows once there's more than one screen.
import { useState } from 'react'
import SiteStatus from './pages/SiteStatus.jsx'
import ProjectsList from './pages/ProjectsList.jsx'
import UpsSizing from './pages/UpsSizing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CompanyDetail from './pages/CompanyDetail.jsx'
import BatteryTelemetry from './pages/BatteryTelemetry.jsx'

const PAGES = [
  { id: 'dashboard', label: 'Overview', fullBleed: true },
  { id: 'ups-sizing', label: 'UPS Sizing', fullBleed: true },
  { id: 'company', label: 'Company Detail', fullBleed: true },
  { id: 'battery', label: 'Battery Telemetry', fullBleed: true },
  { id: 'site-status', label: 'Site status' },
  { id: 'projects-list', label: 'Projects', fullBleed: true },
  // Imported screens are added here: { id, label }
]

// screen id -> element. Imported screens add a case here.
function renderPage(id) {
  switch (id) {
    case 'dashboard': return <Dashboard />
    case 'ups-sizing': return <UpsSizing />
    case 'company': return <CompanyDetail />
    case 'battery': return <BatteryTelemetry />
    case 'site-status': return <SiteStatus />
    case 'projects-list': return <ProjectsList />
    default: return null
  }
}

export default function App() {
  const [page, setPage] = useState(PAGES[0].id)
  const [menuOpen, setMenuOpen] = useState(false)
  const current = PAGES.find((p) => p.id === page) || PAGES[0]

  return (
    <div style={{ minHeight: '100vh' }}>
      {renderPage(current.id)}

      {PAGES.length > 1 && (
        <div className="screen-switch">
          {menuOpen && (
            <div className="screen-switch-menu">
              {PAGES.map((p) => (
                <button
                  key={p.id}
                  className={'screen-switch-item' + (p.id === current.id ? ' active' : '')}
                  onClick={() => { setPage(p.id); setMenuOpen(false) }}
                >{p.label}</button>
              ))}
            </div>
          )}
          <button className="screen-switch-btn" onClick={() => setMenuOpen((o) => !o)}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="1" y="1.5" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.1"/><rect x="7" y="1.5" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.1"/><rect x="1" y="7" width="10" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.1"/></svg>
            {current.label}
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      )}
    </div>
  )
}
