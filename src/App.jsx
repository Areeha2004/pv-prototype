// AI-EDITABLE — top-level screen wiring for the prototype.
// The app boots to Site Status. Library screens are wired in on demand from the
// Screen Library (the tool injects at the LIBRARY-* markers below); once added
// they appear in the floating screen switcher (bottom-left, shown when >1).
import { useState, useEffect } from 'react'
import SiteStatus from './pages/SiteStatus.jsx'
import SitesList from './pages/SitesList.jsx'
import RackDetails from './pages/RackDetails.jsx'
// LIBRARY-IMPORTS

const PAGES = [
  { id: 'sites-list', label: 'Sites', fullBleed: true },
  { id: 'rack-details', label: 'Rack Details', fullBleed: true },
  // LIBRARY-PAGES
  { id: 'site-status', label: 'Site status' },
]

// screen id -> element.
function renderPage(id) {
  switch (id) {
    case 'site-status': return <SiteStatus />
    case 'sites-list': return <SitesList />
    case 'rack-details': return <RackDetails />
    // LIBRARY-CASES
    default: return null
  }
}

export default function App() {
  const [page, setPage] = useState(PAGES[0].id)
  const [menuOpen, setMenuOpen] = useState(false)
  const current = PAGES.find((p) => p.id === page) || PAGES[0]

  // Tell the workspace which screen is on show, so a change someone asks for is
  // applied to (and recorded against) the screen they were actually looking at.
  useEffect(() => {
    try { parent.postMessage({ type: 'proto-page', id: current.id }, '*') } catch {}
  }, [current.id])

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
