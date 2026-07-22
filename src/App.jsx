// AI-EDITABLE — top-level page wiring for the prototype.
// Pages in PAGES render inside the app Layout (sidebar + topbar). A page marked
// `fullBleed: true` (e.g. an imported full-screen design like a login or landing
// screen) renders on its own, without the Layout chrome — prompt to wire it in.
import { useState } from 'react'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Calculator from './pages/Calculator.jsx'
import Telemetry from './pages/Telemetry.jsx'

const PAGES = [
  { id: 'dashboard', label: 'Overview', icon: '⚡' },
  { id: 'telemetry', label: 'Battery telemetry', icon: '🔋' },
  { id: 'calculator', label: 'Power sizing', icon: '🔌' },
  // Imported pages are added here.
]

// page id -> element. Imported pages add a case here.
function renderPage(page) {
  switch (page) {
    case 'dashboard': return <Dashboard />
    case 'telemetry': return <Telemetry />
    case 'calculator': return <Calculator />
    default: return null
  }
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const current = PAGES.find((p) => p.id === page) || PAGES[0]
  const body = renderPage(current.id)

  if (current.fullBleed) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <button
          onClick={() => setPage('dashboard')}
          style={{ position: 'fixed', top: 12, left: 12, zIndex: 9999, padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 12, cursor: 'pointer' }}
        >← Back</button>
        {body}
      </div>
    )
  }

  return (
    <Layout nav={PAGES} active={current.id} onNavigate={setPage} title={current.label}>
      {body}
    </Layout>
  )
}
