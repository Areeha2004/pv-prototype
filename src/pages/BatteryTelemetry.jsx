// AI-EDITABLE — Battery Telemetry. Live fleet of PV LiFePO4 packs: summary
// tiles, state filter, unit table, and a selected-unit SoC history chart with
// per-cell telemetry + an events feed. Data via the mock API (api.getBattery*).
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)

const stateClass = (s) => 'bt-pill bt-' + String(s).toLowerCase().replace(/\s+/g, '-')
const socTone = (n) => (n >= 60 ? 'ok' : n >= 20 ? 'warn' : 'bad')

// Simple SVG line chart of state-of-charge over time (0–100%).
function SocChart({ points }) {
  const W = 620, H = 200, padL = 34, padB = 24, padT = 14, padR = 12
  if (!points || points.length < 2) return <div className="bt-chart-empty">No history</div>
  const iw = W - padL - padR, ih = H - padT - padB
  const x = (i) => padL + (i / (points.length - 1)) * iw
  const y = (v) => padT + (1 - v / 100) * ih
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.soc).toFixed(1)}`).join(' ')
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${padT + ih} L${x(0).toFixed(1)} ${padT + ih} Z`
  const last = points[points.length - 1].soc
  const tone = socTone(last)
  const stroke = tone === 'ok' ? '#37d67a' : tone === 'warn' ? '#ffbf10' : '#ff4100'
  return (
    <svg className="bt-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={padL} x2={W - padR} y1={y(g)} y2={y(g)} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          <text x={padL - 8} y={y(g) + 3} textAnchor="end" className="bt-axis">{g}</text>
        </g>
      ))}
      <defs>
        <linearGradient id="btfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#btfill)" />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (<circle key={i} cx={x(i)} cy={y(p.soc)} r="2.6" fill={stroke} />))}
      {points.map((p, i) => (<text key={'t' + i} x={x(i)} y={H - 7} textAnchor="middle" className="bt-axis">{p.t}</text>))}
    </svg>
  )
}

export default function BatteryTelemetry() {
  const [summary, setSummary] = useState(null)
  const [states, setStates] = useState([])
  const [units, setUnits] = useState([])
  const [events, setEvents] = useState([])
  const [filter, setFilter] = useState('')
  const [selId, setSelId] = useState(null)
  const [history, setHistory] = useState([])

  useEffect(() => {
    Promise.all([api.getBatterySummary(), api.getBatteryStates(), api.getBatteryUnits(), api.getBatteryEvents()])
      .then(([s, st, u, ev]) => { setSummary(s); setStates(st); setUnits(u); setEvents(ev); setSelId(u[0]?.id || null) })
  }, [])

  useEffect(() => { api.getBatteryUnits(filter || undefined).then(setUnits) }, [filter])
  useEffect(() => { if (selId) api.getBatteryHistory(selId).then(setHistory) }, [selId])

  const sel = units.find((u) => u.id === selId) || null
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const Nav = (
    <header className="ss-topbar">
      <div className="ss-logo"><Logo /></div>
      <nav className="ss-nav"><button className="ss-nav-link">Overview</button><button className="ss-nav-link active">Telemetry</button></nav>
      <div className="ss-topbar-right"><span className="ss-live"><i />LIVE</span><span className="ss-avatar" /></div>
    </header>
  )
  if (!summary) return (<div className="bt-page">{Nav}<p className="ss-loading" style={{ padding: 40 }}>Loading telemetry…</p></div>)

  return (
    <div className="bt-page">
      {Nav}
      <div className="bt-head">
        <div>
          <h1 className="bt-title">Battery Telemetry</h1>
          <p className="bt-sub">PV LiFePO4 fleet — live state of charge across sites</p>
        </div>
        <div className="bt-avg"><span className="bt-avg-n">{summary.avgSoc}%</span><span className="bt-avg-l">avg SoC</span></div>
      </div>

      <div className="bt-summary">
        <div className="bt-sum"><span className="bt-sum-n">{summary.total}</span><span className="bt-sum-l">Packs</span></div>
        <div className="bt-sum bt-sum-ok"><span className="bt-sum-n">{summary.allGood}</span><span className="bt-sum-l">All good</span></div>
        <div className="bt-sum bt-sum-info"><span className="bt-sum-n">{summary.charging}</span><span className="bt-sum-l">Charging</span></div>
        <div className="bt-sum bt-sum-bad"><span className="bt-sum-n">{summary.error}</span><span className="bt-sum-l">Error</span></div>
        <div className="bt-sum bt-sum-idle"><span className="bt-sum-n">{summary.noEvent}</span><span className="bt-sum-l">No event</span></div>
      </div>

      <div className="bt-body">
        <div className="bt-left">
          <div className="bt-filters">
            <button className={'bt-chip' + (filter === '' ? ' on' : '')} onClick={() => setFilter('')}>All</button>
            {states.map((s) => (
              <button key={s.id} className={'bt-chip' + (filter === s.label ? ' on' : '')} onClick={() => setFilter(s.label)}>{s.label}</button>
            ))}
          </div>
          <div className="bt-table">
            <div className="bt-tr bt-th"><span>PACK</span><span>SITE</span><span>SoC</span><span>STATE</span></div>
            {units.map((u) => (
              <button key={u.id} className={'bt-tr bt-row' + (u.id === selId ? ' sel' : '')} onClick={() => setSelId(u.id)}>
                <span className="bt-pack">{u.id}</span>
                <span className="bt-site">{u.site}</span>
                <span className="bt-soc">
                  <span className="bt-bar"><i className={'bt-bar-fill bt-' + socTone(u.soc)} style={{ width: u.soc + '%' }} /></span>
                  <span className="bt-soc-n">{u.soc}%</span>
                </span>
                <span className={stateClass(u.state)}>{u.state}</span>
              </button>
            ))}
            {units.length === 0 && <div className="bt-empty">No packs in this state</div>}
          </div>
        </div>

        <div className="bt-right">
          {sel && (
            <div className="bt-detail">
              <div className="bt-detail-head">
                <div>
                  <div className="bt-detail-id">{sel.id}</div>
                  <div className="bt-detail-site">{sel.site} · {sel.model}</div>
                </div>
                <span className={stateClass(sel.state)}>{sel.state}</span>
              </div>
              <SocChart points={history} />
              <div className="bt-metrics">
                <div className="bt-metric"><span className="bt-metric-l">State of charge</span><span className={'bt-metric-v bt-' + socTone(sel.soc)}>{sel.soc}%</span></div>
                <div className="bt-metric"><span className="bt-metric-l">Voltage</span><span className="bt-metric-v">{sel.voltage} V</span></div>
                <div className="bt-metric"><span className="bt-metric-l">Current</span><span className="bt-metric-v">{sel.currentA > 0 ? '+' : ''}{sel.currentA} A</span></div>
                <div className="bt-metric"><span className="bt-metric-l">Temp</span><span className="bt-metric-v">{sel.tempC}°C</span></div>
                <div className="bt-metric"><span className="bt-metric-l">Runtime left</span><span className="bt-metric-v">{sel.runtimeMin} min</span></div>
                <div className="bt-metric"><span className="bt-metric-l">Cycles</span><span className="bt-metric-v">{sel.cycles}</span></div>
              </div>
            </div>
          )}

          <div className="bt-events">
            <div className="bt-events-head">Recent events</div>
            {events.map((e) => (
              <div className="bt-event" key={e.id}>
                <span className={'bt-sev bt-sev-' + e.severity.toLowerCase()}>{e.severity}</span>
                <div className="bt-event-body">
                  <div className="bt-event-msg">{e.message}</div>
                  <div className="bt-event-meta">{e.unit} · {e.site} · {fmtTime(e.at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
