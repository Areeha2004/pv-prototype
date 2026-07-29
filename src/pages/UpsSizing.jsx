// AI-EDITABLE — UPS Sizing / Configure (PV MVP, Figma frame 1489-23986
// "Gallup Data Project - Battery System"). Dark screen: one config card per UPS
// on the left, live-aggregated output tiles + battery discharge chart on the
// right. Every input drives the result (kVA↔kW, min-racks, add/remove UPS).
// Colours + layout mirror the Figma frame. Data via the mock API.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
const ArrowLeft = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6M6 10h11" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const Chevron = () => (<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#dbd2ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const Check = () => (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6l2.5 2.5L9.5 3.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>)

let uid = 0
const newUps = () => ({ id: ++uid, estimateName: 'Gallup Data Hospital Project', loadKw: 500, unit: 'kW', runtimeMinutes: 15, voltageProfile: 'High Voltage (480V) - 6S', upsType: 'Eaton 93PM', useMinRacks: false, redundancy: 'N', comms: 'Modbus TCP/IP' })

function Field({ label, req, children }) {
  return (
    <div className="ux-field">
      <div className="ux-label">{label}{req && <span className="ux-req">*</span>}</div>
      {children}
    </div>
  )
}
function Select({ value, onChange, options }) {
  return (
    <div className="ux-select">
      <select value={value} onChange={onChange}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
      <Chevron />
    </div>
  )
}

// Battery discharge chart — kW over minutes. Green BOL, orange EOL SOH,
// blue vertical target-runtime line. Y 0..maxY kW, X 0..tMax min.
function DischargeChart({ curve, tMax, target, maxY }) {
  const W = 1066, H = 348, padL = 66, padR = 0, padT = 8, padB = 34
  if (!curve || curve.length < 2) return null
  const iw = W - padL - padR, ih = H - padT - padB
  const x = (t) => padL + (t / tMax) * iw
  const y = (v) => padT + (1 - v / maxY) * ih
  const path = (key) => curve.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ')
  const bolArea = `${path('bol')} L${x(tMax).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`
  const yTicks = []
  for (let g = 0; g <= maxY; g += maxY / 6) yTicks.push(Math.round(g))
  const xTicks = []
  for (let t = 0; t <= tMax; t += 5) xTicks.push(t)
  return (
    <svg className="ux-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="uxbol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00a653" stopOpacity="0.16" />
          <stop offset="1" stopColor="#00a653" stopOpacity="0" />
        </linearGradient>
      </defs>
      {yTicks.map((g) => (
        <g key={g}>
          <line x1={padL} x2={W - padR} y1={y(g)} y2={y(g)} stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
          <text x={padL - 14} y={y(g) + 5} textAnchor="end" className="ux-axis">{g} kW</text>
        </g>
      ))}
      <path d={bolArea} fill="url(#uxbol)" />
      <path d={path('eol')} fill="none" stroke="#ffbf10" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <path d={path('bol')} fill="none" stroke="#00a653" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <line x1={x(target)} x2={x(target)} y1={y(maxY)} y2={y(0)} stroke="#00a3e4" strokeWidth="1.6" />
      {xTicks.map((t) => (<text key={t} x={x(t)} y={H - 8} textAnchor="middle" className="ux-axis">{t} min</text>))}
    </svg>
  )
}

const Tile = ({ label, value }) => (
  <div className="ux-tile"><div className="ux-tile-l">{label}</div><div className="ux-tile-v">{value}</div></div>
)

function UpsCard({ ups, index, unitEnergy, opts, onField, onRemove, canRemove }) {
  const [advanced, setAdvanced] = useState(false)
  const set = (k, v) => onField(index, k, v)
  return (
    <div className="ux-card">
      <div className="ux-card-head">
        <span className="ux-card-name">UPS {index + 1}</span><span className="ux-dot" />
        <span className="ux-card-energy">{unitEnergy != null ? unitEnergy : '—'} kWH</span>
        {canRemove && <button className="ux-remove" title="Remove UPS" onClick={() => onRemove(index)}>×</button>}
      </div>

      <Field label="Voltage Profile" req>
        <Select value={ups.voltageProfile} onChange={(e) => set('voltageProfile', e.target.value)} options={opts.voltageProfiles.length ? opts.voltageProfiles : [ups.voltageProfile]} />
      </Field>
      <Field label="Estimate name" req>
        <input className="ux-input" value={ups.estimateName} onChange={(e) => set('estimateName', e.target.value)} />
      </Field>
      <div className="ux-row2">
        <Field label="Power load for UPS" req>
          <input className="ux-input" type="number" value={ups.loadKw} onChange={(e) => set('loadKw', e.target.value)} />
        </Field>
        <Field label="Type" req>
          <div className="ux-radios">
            <button className={'ux-radio' + (ups.unit === 'kW' ? ' on' : '')} onClick={() => set('unit', 'kW')}><span className="ux-dotr" />kW</button>
            <button className={'ux-radio' + (ups.unit === 'kVA' ? ' on' : '')} onClick={() => set('unit', 'kVA')}><span className="ux-dotr" />kVA</button>
          </div>
        </Field>
      </div>
      <div className="ux-row2">
        <Field label="Runtime for UPS (min)" req>
          <input className="ux-input" type="number" value={ups.runtimeMinutes} onChange={(e) => set('runtimeMinutes', e.target.value)} />
        </Field>
        <label className="ux-check">
          <input type="checkbox" checked={ups.useMinRacks} onChange={(e) => set('useMinRacks', e.target.checked)} />
          <span className="ux-check-box">{ups.useMinRacks && <Check />}</span>Use minimum racks
        </label>
      </div>
      <Field label="UPS Type" req>
        <Select value={ups.upsType} onChange={(e) => set('upsType', e.target.value)} options={opts.upsTypes.length ? opts.upsTypes : [ups.upsType]} />
      </Field>

      <button className="ux-advanced" onClick={() => setAdvanced((a) => !a)}>{advanced ? 'Hide' : 'Show'} advanced settings</button>
      {advanced && (
        <div className="ux-row2">
          <Field label="Comms">
            <Select value={ups.comms} onChange={(e) => set('comms', e.target.value)} options={['Modbus TCP/IP', 'Modbus RTU', 'SNMP', 'BACnet']} />
          </Field>
          <Field label="Redundancy" req>
            <Select value={ups.redundancy} onChange={(e) => set('redundancy', e.target.value)} options={['N', 'N+1', '2N']} />
          </Field>
        </div>
      )}
    </div>
  )
}

export default function UpsSizing() {
  const [opts, setOpts] = useState({ voltageProfiles: [], upsTypes: [] })
  const [upsList, setUpsList] = useState([newUps()])
  const [r, setR] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => { api.getSizingOptions().then(setOpts) }, [])
  // recompute whenever ANY sizing-relevant field of ANY UPS changes
  const sig = JSON.stringify(upsList.map((u) => [u.loadKw, u.unit, u.runtimeMinutes, u.voltageProfile, u.useMinRacks]))
  useEffect(() => { api.computeSizingAggregate(upsList).then(setR) }, [sig])

  const setField = (i, k, v) => { setSaved(false); setUpsList((l) => l.map((u, j) => (j === i ? { ...u, [k]: v } : u))) }
  const addUps = () => { setSaved(false); setUpsList((l) => [...l, newUps()]) }
  const removeUps = (i) => { setSaved(false); setUpsList((l) => l.filter((_, j) => j !== i)) }
  const maxY = r ? Math.max(600, Math.ceil((r.maxKw * 1.25) / 100) * 100) : 600

  return (
    <div className="ux-page">
      <header className="ss-topbar">
        <div className="ss-logo"><Logo /></div>
        <nav className="ss-nav"><button className="ss-nav-link">Overview</button><button className="ss-nav-link active">Projects</button></nav>
        <div className="ss-topbar-right"><span className="ss-avatar" /></div>
      </header>

      <div className="ux-frame">
        <div className="ux-hero">
          <div className="ux-hero-line1"><button className="ux-back"><ArrowLeft /></button><span className="ux-eyebrow">Main Hospital Building</span></div>
          <div className="ux-hero-row">
            <h1 className="ux-title">Gallup Data Project - Battery System</h1>
            <div className="ux-steps"><span className="ux-step done"><Check /></span><span className="ux-step-bar" /><span className="ux-step">2</span></div>
          </div>
        </div>

        <div className="ux-cols">
          {/* ---- left: one card per UPS ---- */}
          <div className="ux-side">
            {upsList.map((ups, i) => (
              <UpsCard key={ups.id} ups={ups} index={i} unitEnergy={r && r.units[i] ? r.units[i].systemEnergy : null} opts={opts} onField={setField} onRemove={removeUps} canRemove={upsList.length > 1} />
            ))}
            <button className="ux-addups" onClick={addUps}>Add another UPS</button>
            <button className={'ux-save' + (saved ? ' done' : '')} onClick={() => setSaved(true)}>{saved ? 'Saved ✓' : 'Save project'}</button>
          </div>

          {/* ---- right: aggregated output ---- */}
          <div className="ux-main">
            <div className="ux-stats">
              <Tile label="Profile Duration" value={r ? r.profileDuration + ' min' : '—'} />
              <Tile label="Reserve at EOL" value={r ? '+' + r.reserveEol + ' min' : '—'} />
              <Tile label="Reserve at BOL" value={r ? '+' + r.reserveBol + ' min' : '—'} />
              <Tile label="Peak Battery Power Capability" value={r ? r.peakPower.toFixed(1) + ' kW' : '—'} />
              <Tile label="Profile Energy" value={r ? r.profileEnergy + ' kWh' : '—'} />
              <Tile label="Packs" value={r ? r.packs : '—'} />
            </div>

            <div className="ux-chartwrap">
              <div className="ux-legend">
                <span className="ux-leg"><i style={{ background: '#00a653' }} />Day one (BOL)</span>
                <span className="ux-leg"><i style={{ background: '#ffbf10' }} />At EOL SOH</span>
                <span className="ux-leg"><i style={{ background: '#00a3e4' }} />Target Runtime</span>
              </div>
              {r && <DischargeChart curve={r.curve} tMax={r.tMax} target={r.targetRuntime} maxY={maxY} />}
            </div>

            <div className="ux-stats ux-stats-bottom">
              <Tile label="System Energy" value={r ? r.systemEnergy + ' kWh' : '—'} />
              <Tile label="Est. Weight" value={r ? r.weightLbs.toLocaleString() + ' lbs' : '—'} />
              <Tile label="Peak Current" value={r ? r.peakCurrent + ' A' : '—'} />
              <Tile label="Output" value={r ? r.output + ' VDC' : '—'} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
