// AI-EDITABLE — Rack Details (BlueSky Hospital), Figma frames 18-7748 / 18-4972
// / 18-5444. ONE data-driven screen that covers all three states: a battery can
// be ok / alert / maintenance / call-service (badge from data), and selecting a
// battery draws its SoC curve + drives the bottom stats. Data via the mock API.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Arrow = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6M6 10h11" stroke="#dbd2ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const Chevron = () => (<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#dbd2ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const Download = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#dbd2ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3v10m0 0l-4-4m4 4l4-4M4 16h12" /></svg>)

const BADGE = { alert: 'ALERT', maintenance: 'MAINTENANCE', 'call-service': 'CALL SERVICE' }
// colour assigned to each selected battery's SoC line, by selection order
const LINE_COLORS = ['#3ddc84', '#2f9fe6', '#c084fc', '#ffbf10', '#ff7a45']

// Exact Figma heatmap columns (left→right). Each is a top→transparent gradient
// of its colour, with a per-column opacity — that low opacity is what mutes it.
// Values copied verbatim from the Figma dev-mode CSS.
const COLS = [
  { c: '#6D4FFF', o: 0.16 }, { c: '#6D4FFF', o: 0.16 }, { c: '#6D4FFF', o: 0.16 },
  { c: '#7352D2', o: 0.24 }, { c: '#9152A8', o: 0.30 }, { c: '#B4507D', o: 0.35 },
  { c: '#D24E5F', o: 0.30 },
  { c: '#B4507D', o: 0.35 }, { c: '#9152A8', o: 0.30 }, { c: '#7352D2', o: 0.24 },
  { c: '#6D4FFF', o: 0.16 }, { c: '#6D4FFF', o: 0.16 }, { c: '#6D4FFF', o: 0.16 },
]
const col = (i) => COLS[i] || COLS[COLS.length - 1]

// smooth a series of [x,y] points into a soft cubic-bezier path (Catmull-Rom)
function smoothPath(pts) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

function Chart({ data, series }) {
  const N = data.timeLabels.length
  const W = 1210, H = 540, axT = 38, axB = 34, gutL = 64, gutR = 58
  const plotT = axT, plotH = H - axT - axB, plotL = gutL, plotW = W - gutL - gutR
  const colW = plotW / N
  const cx = (i) => plotL + (i + 0.5) * colW
  const vMin = 13.2, vMax = 14.2
  const vy = (v) => plotT + (1 - (v - vMin) / (vMax - vMin)) * plotH
  const sy = (s) => plotT + (1 - s / 100) * plotH
  const vLabels = []; for (let v = 14.2; v > 13.15; v -= 0.1) vLabels.push(Math.round(v * 10) / 10)
  const sLabels = []; for (let s = 100; s >= 0; s -= 10) sLabels.push(s)
  const pts = (arr, yf) => arr.map((v, i) => [cx(i), yf(v)])
  return (
    <svg className="rk-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        {data.tempF.map((t, i) => (
          <linearGradient key={i} id={'rkg' + i} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={col(i).c} stopOpacity="1" />
            <stop offset="1" stopColor={col(i).c} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      {/* temperature heatmap columns — exact Figma gradient + per-column opacity */}
      {data.tempF.map((t, i) => (
        <rect key={i} x={plotL + i * colW} y={plotT} width={colW + 0.6} height={plotH} fill={`url(#rkg${i})`} opacity={col(i).o} />
      ))}
      {/* faint vertical separators between temperature columns (no box grid) */}
      {data.tempF.map((t, i) => (i ? <line key={'s' + i} x1={plotL + i * colW} x2={plotL + i * colW} y1={plotT} y2={plotT + plotH} stroke="rgba(255,255,255,0.035)" strokeWidth="1" /> : null))}
      {/* temp axis (top) */}
      {data.tempF.map((t, i) => (<text key={'t' + i} x={cx(i)} y={19} textAnchor="middle" className="rk-ax">{t}°F</text>))}
      {/* voltage axis (left) */}
      {vLabels.map((v) => (<text key={'v' + v} x={plotL - 10} y={vy(v) + 4} textAnchor="end" className="rk-ax">{v.toFixed(1)} V</text>))}
      {/* SoC axis (right) */}
      {sLabels.map((s) => (<text key={'s' + s} x={W - gutR + 12} y={sy(s) + 4} textAnchor="start" className="rk-ax">{s}%</text>))}
      {/* time axis (bottom) */}
      {data.timeLabels.map((tl, i) => (<text key={'x' + i} x={cx(i)} y={H - 10} textAnchor="middle" className="rk-ax">{tl}</text>))}
      {/* voltage bounds (dashed, smoothed) — warm tan like the frame */}
      <path d={smoothPath(pts(data.voltUpper, vy))} fill="none" stroke="rgba(214,196,168,0.42)" strokeWidth="1.3" strokeDasharray="2 5" strokeLinecap="round" />
      <path d={smoothPath(pts(data.voltLower, vy))} fill="none" stroke="rgba(214,196,168,0.42)" strokeWidth="1.3" strokeDasharray="2 5" strokeLinecap="round" />
      {/* one smoothed SoC line per selected battery, in its colour; an alert
          battery turns amber through the dip with a marker dot */}
      {series.map((s) => {
        const minIdx = s.soc.indexOf(Math.min(...s.soc))
        return (
          <g key={s.id}>
            <path d={smoothPath(pts(s.soc, sy))} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {s.alert && (<>
              <path d={smoothPath(s.soc.slice(4, 9).map((v, k) => [cx(k + 4), sy(v)]))} fill="none" stroke="#ffbf10" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={cx(minIdx)} cy={sy(s.soc[minIdx])} r="4.5" fill="#ffbf10" />
            </>)}
          </g>
        )
      })}
    </svg>
  )
}

export default function RackDetails() {
  const [data, setData] = useState(null)
  const [rackIdx, setRackIdx] = useState(0)
  // multiple batteries can be selected; each gets its own coloured SoC line
  const [selIds, setSelIds] = useState(['1-3', '1-5'])

  useEffect(() => { api.getRackDetail().then(setData) }, [])
  if (!data) return <div className="rk-page"><p className="ss-loading" style={{ padding: 48 }}>Loading rack…</p></div>

  const rack = data.racks[rackIdx]
  const colorFor = (id) => LINE_COLORS[selIds.indexOf(id) % LINE_COLORS.length]
  const selected = selIds.map((id) => rack.batteries.find((b) => b.id === id)).filter(Boolean)
  const series = selected.map((b) => ({ id: b.id, soc: b.soc, color: colorFor(b.id), alert: b.state === 'alert' }))
  const primary = selected[0] || null
  const stat = { status: 'Running normally', temp: Math.max(...data.tempF), health: primary ? primary.health : 81, cycles: primary ? primary.cycleCount : 321 }
  const pick = (id) => setSelIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <div className="rk-page">
      <div className="rk-inner">
        <button className="rk-back"><Arrow /> Back to overview</button>
        <div className="rk-head">
          <div>
            <h1 className="rk-title">Rack Details</h1>
            <p className="rk-site">{data.site}</p>
          </div>
          <div className="rk-head-right">
            <button className="rk-date">Select date <Chevron /></button>
            <button className="rk-dl"><Download /></button>
          </div>
        </div>

        <div className="rk-body">
          {/* left: rack tabs + battery list */}
          <div className="rk-side">
            <div className="rk-tabs">
              {data.racks.map((r, i) => (
                <button key={r.id} className={'rk-tab' + (i === rackIdx ? ' on' : '')} onClick={() => { setRackIdx(i); setSelIds([]) }}>{r.name}</button>
              ))}
            </div>
            <div className="rk-list">
              {rack.batteries.map((b) => (
                <button key={b.id} className={'rk-row' + (selIds.includes(b.id) ? ' sel' : '')} onClick={() => pick(b.id)}>
                  <span className="rk-row-name">{b.name}</span>
                  {selIds.includes(b.id) && <span className="rk-soc-leg"><i style={{ background: colorFor(b.id) }} />SoC</span>}
                  {b.state !== 'ok' && <span className={'rk-badge rk-badge-' + b.state}>{BADGE[b.state]}</span>}
                </button>
              ))}
            </div>
          </div>

          {/* right: chart + bottom stats */}
          <div className="rk-main">
            <div className="rk-chartwrap">
              <Chart data={data} series={series} />
              <div className="rk-zoom"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button></div>
            </div>
            <div className="rk-stats">
              <div className="rk-stat"><div className="rk-stat-v">{stat.status}</div><div className="rk-stat-l">Current Status</div></div>
              <div className="rk-stat"><div className="rk-stat-v">{stat.temp}°F</div><div className="rk-stat-l">Current Temperature</div></div>
              <div className="rk-stat"><div className="rk-stat-v">{stat.health}%</div><div className="rk-stat-l">Health</div></div>
              <div className="rk-stat"><div className="rk-stat-v">{stat.cycles}</div><div className="rk-stat-l">Cycle Count</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
