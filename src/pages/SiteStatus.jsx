// AI-EDITABLE — BlueSky Hospital energy overview (PV_MVP_forDEV import).
// One screen, three states the client flips between: Normal / Outage / Charging.
// Data + actions go through the mock API service (src/mock/api.js) so the screen
// reflects the app's data layer, and every control does something real:
//   • Normal/Outage/Charging switcher   • Contact Support  → creates a ticket
//   • Schedule Service → books a visit    • See all reports  → loads full list
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const TONE = { voltage: 'var(--voltage)', orange: 'var(--orange)', yellow: 'var(--yellow)' }

// --- inline icons (no emoji, no external assets) ----------------------------
const Logo = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
    <path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" />
  </svg>
)
const Chat = () => (
  <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M3 4.5h14v9H8l-4 3v-3H3z" /></svg>
)
const Bell = () => (
  <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M6 8a4 4 0 1 1 8 0c0 4 1.5 5 1.5 5h-11S6 12 6 8zM8.5 16a1.5 1.5 0 0 0 3 0" /></svg>
)
const Bluetooth = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><path d="M5 4.5L11 11l-3 2.5v-11L11 5 5 11.5" /></svg>
)
const Chevron = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4.5L6 7.5 9 4.5" /></svg>
)
const ArrowLeft = () => (
  <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4L6 9l5 5M6 9h8" /></svg>
)
const ArrowRight = () => (
  <svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h9M9 4l5 5-5 5" /></svg>
)
const ListIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 5h10M4 9h10M4 13h7" /></svg>
)
const Bolt = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" /></svg>
)

function TopBar({ ago, grid, onToggleGrid }) {
  return (
    <header className="ss-topbar">
      <div className="ss-logo"><Logo /></div>
      <nav className="ss-nav">
        <button className="ss-nav-link active">Overview</button>
        <button className="ss-nav-link">Projects</button>
      </nav>
      <div className="ss-topbar-right">
        {grid && (
          <>
            <span className="ss-live" title={'Live from api.getSiteStatus() — updated ' + ago}><i />Live · {ago}</span>
            {grid === 'On Grid'
              ? <button className="ss-grid-btn danger" onClick={() => onToggleGrid(false)}><Bolt /> Cut grid power</button>
              : <button className="ss-grid-btn" onClick={() => onToggleGrid(true)}><Bolt /> Restore grid</button>}
            <span className="ss-topbar-sep" />
          </>
        )}
        <button className="ss-icon-btn"><Chat /></button>
        <button className="ss-icon-btn ss-has-dot"><Bell /></button>
        <span className="ss-avatar" />
      </div>
    </header>
  )
}

function Stat({ value, sub }) {
  return (
    <div className="ss-stat">
      <div className="ss-stat-val">{value}</div>
      <div className="ss-stat-sub">{sub}</div>
    </div>
  )
}

const cap = (x) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : x)
function timeAgo(iso) {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (s < 5) return 'just now'
  if (s < 60) return s + 's ago'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  return Math.floor(s / 3600) + 'h ago'
}

export default function SiteStatus() {
  const [data, setData] = useState(null)
  const [reportsOverride, setReportsOverride] = useState(null) // full list after "see all"
  const [modal, setModal] = useState(null)                      // 'support' | 'service' | null
  const [form, setForm] = useState({ name: '', message: '', date: '', note: '' })
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [, tick] = useState(0)                                  // re-render the "updated ago" label each second

  useEffect(() => { api.getSiteStatus().then(setData) }, [])
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])

  // Live simulation: while the system is still settling (batteries draining or
  // recharging), advance one backend tick — the bar, %s, LEDs and status all
  // animate FROM THE DATA. Stops on its own when steady.
  useEffect(() => {
    if (!data || !data.settling) return
    const t = setTimeout(async () => { setData(await api.stepSim()) }, 650)
    return () => clearTimeout(t)
  }, [data])

  // Idle poll: when steady (not animating, no modal), re-read Supabase every few
  // seconds — so a change made directly in the DB shows up live on the screen.
  useEffect(() => {
    if (!data || data.settling || modal) return
    const t = setInterval(async () => { setData(await api.getSiteStatus()) }, 4000)
    return () => clearInterval(t)
  }, [data && data.settling, modal])

  // Flip the ROOT cause (grid). Everything else follows from the telemetry.
  async function toggleGrid(on) { setReportsOverride(null); setData(await api.setGrid(on)) }

  function flash(msg) {
    setToast(msg)
    clearTimeout(flash._t)
    flash._t = setTimeout(() => setToast(''), 3200)
  }
  function openModal(type) { setForm({ name: '', message: '', date: '', note: '' }); setModal(type) }
  async function seeAllReports() { setReportsOverride(await api.getSiteReports()) }
  async function submitModal(e) {
    e.preventDefault()
    setBusy(true)
    try {
      if (modal === 'support') {
        const t = await api.createSupportTicket({ name: form.name, message: form.message })
        flash(`Support ticket ${t.id} created — we'll be in touch`)
      } else {
        const b = await api.scheduleService({ date: form.date, note: form.note })
        flash(`Service ${b.id} scheduled for ${b.date}`)
      }
      setModal(null)
    } finally { setBusy(false) }
  }

  if (!data) {
    return (<div className="ss-page"><TopBar /><main className="ss-main"><p className="ss-loading">Loading site status…</p></main></div>)
  }

  const s = data                                   // the screen renders from the live state
  const reports = reportsOverride || data.reports
  const color = TONE[s.tone]
  const ago = timeAgo(s.updatedAt)

  return (
    <div className="ss-page">
      <TopBar ago={ago} grid={s.grid.value} onToggleGrid={toggleGrid} />

      <main className="ss-main">
        <div className="ss-crumb-row">
          <span className="ss-crumb"><ArrowLeft /> {s.name}</span>
        </div>

        <div className="ss-body">
          <h1 className="ss-headline">{s.headline}</h1>

          <div className="ss-actions">
            <button className="ss-btn ss-btn-primary" onClick={() => openModal('support')}>Contact Support</button>
            <button className="ss-btn ss-btn-outline" onClick={() => openModal('service')}>Schedule Service</button>
            <button className="ss-btn ss-btn-icon" onClick={seeAllReports} title="Show all reports"><ListIcon /></button>
          </div>

          <div className="ss-bar">
            <div className="ss-bar-track" style={{ background: `color-mix(in srgb, ${color} 16%, #000)` }} />
            <div className="ss-bar-fill" style={{ width: s.capacity + '%', background: color }}>
              <span className="ss-bar-pct">{s.capacity}<span className="ss-bar-pct-sym">%</span></span>
            </div>
          </div>

          <div className="ss-stats">
            <Stat value={s.weather.value} sub={s.weather.sub} />
            <Stat value={s.grid.value} sub={s.grid.sub} />
            <Stat value={<>{s.modules.value} <span className="ss-bang">!</span></>} sub={s.modules.sub} />
            <Stat value={s.store.value} sub={s.store.sub} />
          </div>

          <div className="ss-reports">
            {reports.map((r) => (
              <div className="ss-report" key={r.id}>
                <span className="ss-report-label">{r.label}</span>
                <span className={'ss-tag ss-tag-' + r.tone}>{r.tag}</span>
                <span className="ss-report-date">{r.date.split(' ')[0]} <span className="ss-report-mon">{r.date.split(' ')[1]}</span></span>
              </div>
            ))}
            {!reportsOverride && (
              <button className="ss-seeall" onClick={seeAllReports}>SEE ALL REPORTS <ArrowRight /></button>
            )}
          </div>

          <aside className="ss-rack">
            <div className="ss-rack-head">
              <span className="ss-rack-title">{s.rack.name} <Chevron /></span>
              <span className="ss-rack-bt"><Bluetooth /></span>
            </div>
            <div className="ss-rack-grid">
              {s.rack.batteries.map((b) => (
                <div className="ss-batt" key={b.id}>
                  <div className="ss-batt-left">
                    <div className="ss-batt-name">{b.name} <Chevron />{b.alert && <span className="ss-alert">ALERT</span>}</div>
                    <span className="ss-radio" />
                  </div>
                  <div className="ss-batt-right">
                    <div className="ss-batt-pct">{b.pct}%</div>
                    <div className="ss-batt-dots">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const lit = i < Math.ceil(b.pct / 20)
                        const top = i === Math.ceil(b.pct / 20) - 1
                        return <span key={i} className={'ss-dot' + (lit ? ' on' : '') + (lit && b.alert && top ? ' amber' : '')} />
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>

      {modal && (
        <div className="ss-modal" onClick={() => setModal(null)}>
          <form className="ss-modal-card" onClick={(e) => e.stopPropagation()} onSubmit={submitModal}>
            <h3 className="ss-modal-title">{modal === 'support' ? 'Contact Support' : 'Schedule Service'}</h3>
            {modal === 'support' ? (
              <>
                <label className="ss-field-label">Your name</label>
                <input className="ss-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
                <label className="ss-field-label">How can we help?</label>
                <textarea className="ss-field" rows="3" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe the issue…" />
              </>
            ) : (
              <>
                <label className="ss-field-label">Preferred date</label>
                <input className="ss-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="e.g. 22 Apr, morning" />
                <label className="ss-field-label">Notes</label>
                <textarea className="ss-field" rows="3" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Anything we should know…" />
              </>
            )}
            <div className="ss-modal-actions">
              <button type="button" className="ss-btn ss-btn-outline" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="ss-btn ss-btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Submit'}</button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className="ss-toast">{toast}</div>}
    </div>
  )
}
