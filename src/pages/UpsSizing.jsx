// AI-EDITABLE — UPS Sizing / Configure screen (PV MVP, Figma node 1489:23985).
// A config form (SizingInput shape) drives a live-computed sizing profile + a
// battery discharge chart. Data via the mock API (api.getSizingOptions /
// api.computeSizingProfile). Change any input → the output + chart recompute.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
const Back = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4l-6 6 6 6M6 10h9" /></svg>)
const Check = () => (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2L5 8.6 9.5 3.4" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>)

function Field({ label, req, children }) {
  return (<label className="us-field"><span className="us-flabel">{label}{req && <i>*</i>}</span>{children}</label>)
}
function Tile({ label, value }) {
  return (<div className="us-tile"><div className="us-tile-l">{label}</div><div className="us-tile-v">{value}</div></div>)
}

// Battery discharge chart — BOL/EOL power curves + the target-runtime marker.
function Chart({ r }) {
  if (!r) return null
  const W = 900, H = 380, padL = 60, padB = 40, padT = 34, padR = 20
  const yMax = Math.max(600, Math.ceil(r.maxKw * 1.25 / 100) * 100)
  const x = (t) => padL + (t / r.tMax) * (W - padL - padR)
  const y = (kw) => padT + (1 - kw / yMax) * (H - padT - padB)
  const path = (key) => r.curve.map((p, i) => (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p[key]).toFixed(1)).join(' ')
  const yTicks = []; for (let v = 0; v <= yMax; v += yMax / 6) yTicks.push(Math.round(v))
  const xTicks = []; for (let t = 0; t <= r.tMax; t += Math.max(5, Math.round(r.tMax / 7 / 5) * 5)) xTicks.push(t)
  return (
    <svg className="us-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      {yTicks.map((v) => (<g key={v}><line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="rgba(255,255,255,0.06)" /><text x={padL - 10} y={y(v) + 3} textAnchor="end" className="us-axis">{v} kW</text></g>))}
      {xTicks.map((t) => (<text key={t} x={x(t)} y={H - padB + 20} textAnchor="middle" className="us-axis">{t} min</text>))}
      <line x1={x(r.targetRuntime)} y1={padT} x2={x(r.targetRuntime)} y2={H - padB} stroke="#3aa0ff" strokeWidth="1.5" />
      <path d={path('bol') + ` L ${x(r.tMax)} ${y(0)} L ${padL} ${y(0)} Z`} fill="rgba(5,205,153,0.08)" stroke="none" />
      <path d={path('eol')} fill="none" stroke="#ffb020" strokeWidth="2.5" />
      <path d={path('bol')} fill="none" stroke="#05cd99" strokeWidth="2.5" />
    </svg>
  )
}

export default function UpsSizing() {
  const [opts, setOpts] = useState(null)
  const [input, setInput] = useState({ name: 'Gallup Data Hospital Project', loadKw: 500, type: 'kW', runtimeMinutes: 15, voltageProfile: 'High Voltage (480V) - 6S', upsType: 'Eaton 93PM', modbus: 'Modbus TCP/IP', redundancy: 'N', minRacks: false })
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState('')

  useEffect(() => { api.getSizingOptions().then(setOpts) }, [])
  useEffect(() => { api.computeSizingProfile(input).then(setResult) }, [input.loadKw, input.runtimeMinutes, input.voltageProfile])
  const set = (k, v) => setInput((s) => ({ ...s, [k]: v }))
  const save = () => { setSaved('Project saved'); clearTimeout(save._t); save._t = setTimeout(() => setSaved(''), 2600) }

  return (
    <div className="us-page">
      <header className="ss-topbar">
        <div className="ss-logo"><Logo /></div>
        <nav className="ss-nav"><button className="ss-nav-link">Overview</button><button className="ss-nav-link active">Projects</button></nav>
        <div className="ss-topbar-right"><span className="ss-avatar" /></div>
      </header>

      <main className="us-main">
        <div className="us-head">
          <button className="us-back"><Back /></button>
          <h1 className="us-title">{input.name.replace(' Hospital Project', '')} - Battery System</h1>
          <div className="us-steps"><span className="us-step done"><Check /></span><span className="us-step-line" /><span className="us-step">2</span></div>
        </div>

        <div className="us-body">
          <div className="us-panel us-form">
            <div className="us-form-head">UPS 1 · <b>{result ? result.systemEnergy : '—'} KWH</b></div>
            <Field label="Voltage Profile" req>
              <select className="us-input" value={input.voltageProfile} onChange={(e) => set('voltageProfile', e.target.value)}>{(opts?.voltageProfiles || [input.voltageProfile]).map((v) => <option key={v}>{v}</option>)}</select>
            </Field>
            <Field label="Estimate name" req>
              <input className="us-input" value={input.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <div className="us-row">
              <Field label="Power load for UPS" req><input className="us-input" type="number" value={input.loadKw} onChange={(e) => set('loadKw', e.target.value)} /></Field>
              <Field label="Type" req>
                <div className="us-radios">{['kW', 'kVA'].map((t) => <button key={t} className={'us-radio' + (input.type === t ? ' on' : '')} onClick={() => set('type', t)}><i />{t}</button>)}</div>
              </Field>
            </div>
            <div className="us-row">
              <Field label="Runtime for UPS (min)" req><input className="us-input" type="number" value={input.runtimeMinutes} onChange={(e) => set('runtimeMinutes', e.target.value)} /></Field>
              <label className="us-check"><input type="checkbox" checked={input.minRacks} onChange={(e) => set('minRacks', e.target.checked)} /> Use minimum racks</label>
            </div>
            <Field label="UPS Type"><select className="us-input" value={input.upsType} onChange={(e) => set('upsType', e.target.value)}>{(opts?.upsTypes || [input.upsType]).map((v) => <option key={v}>{v}</option>)}</select></Field>
            <div className="us-row">
              <Field label="Redundancy" req><select className="us-input" value={input.redundancy} onChange={(e) => set('redundancy', e.target.value)}>{['N', 'N+1', '2N'].map((v) => <option key={v}>{v}</option>)}</select></Field>
              <Field label="Comms"><select className="us-input" value={input.modbus} onChange={(e) => set('modbus', e.target.value)}>{['Modbus TCP/IP', 'Modbus RTU', 'SNMP'].map((v) => <option key={v}>{v}</option>)}</select></Field>
            </div>
            <button className="us-add">＋ Add another UPS</button>
            <button className="us-save" onClick={save}>{saved || 'Save project'}</button>
          </div>

          <div className="us-panel us-output">
            <div className="us-tiles">
              <Tile label="Profile Duration" value={(result?.profileDuration ?? '—') + ' MIN'} />
              <Tile label="Reserve at EOL" value={'+' + (result?.reserveEol ?? '—') + ' MIN'} />
              <Tile label="Reserve at BOL" value={'+' + (result?.reserveBol ?? '—') + ' MIN'} />
              <Tile label="Peak Battery Power Capability" value={(result?.peakPower ?? '—') + ' KW'} />
              <Tile label="Profile Energy" value={(result?.profileEnergy ?? '—') + ' KWH'} />
              <Tile label="Packs" value={result?.packs ?? '—'} />
            </div>
            <div className="us-legend">
              <span><i style={{ background: '#05cd99' }} />Day one (BOL)</span>
              <span><i style={{ background: '#ffb020' }} />At EOL SOH</span>
              <span><i style={{ background: '#3aa0ff' }} />Target Runtime</span>
            </div>
            <Chart r={result} />
            <div className="us-outfoot">
              <div><span>System Energy</span><b>{result?.systemEnergy ?? '—'} KWH</b></div>
              <div><span>Est. Weight</span><b>{result ? result.weightLbs.toLocaleString() : '—'} LBS</b></div>
              <div><span>Peak Current</span><b>{result?.peakCurrent ?? '—'} A</b></div>
              <div><span>Output</span><b>{result?.output ?? '—'} VDC</b></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
