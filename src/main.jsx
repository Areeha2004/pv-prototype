// PROTECTED — app bootstrap + error boundary. The AI must never modify this file.
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/theme.css'

// Catches React render crashes so a bad change shows a recoverable error
// panel (and reports to the studio shell) instead of a blank screen.
class ErrorBoundary extends React.Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    try {
      parent.postMessage(
        { type: 'proto-error', kind: 'runtime', message: String(error), stack: error?.stack || null },
        '*'
      )
    } catch {}
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ padding: 32, fontFamily: 'system-ui, sans-serif' }}>
        <h2 style={{ color: '#dc2626', margin: '0 0 8px' }}>Prototype crashed</h2>
        <pre style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: 16, whiteSpace: 'pre-wrap', fontSize: 13 }}>
          {String(this.state.error)}
        </pre>
        <button
          onClick={() => location.reload()}
          style={{ marginTop: 12, padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}
        >
          Reload prototype
        </button>
      </div>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)
