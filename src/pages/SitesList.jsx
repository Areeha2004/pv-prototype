// AI-EDITABLE — Sites / Locations overview (Figma frame 18-5686). A black side
// panel ("side rack") listing every site with its live status, active modules,
// SoC, last event, plus outage/assignment context. Data-driven via the mock API.
// Panel, badges, bar + assignment card copied from the Figma dev-mode CSS.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'
// Real Figma map: replace src/library/sites-map.png with the exported map PNG.
// (A 1×1 placeholder ships by default; the stylized grid shows until it's set.)
import mapImg from './sites-map.png'

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
const Chevron = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M6 8l4 4 4-4" stroke="#dbd2ff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const Bolt = () => (<svg width="14" height="18" viewBox="0 0 14 18" fill="none"><path d="M8 1L2.5 10H7l-1 7 5.5-9H7l1-7z" fill="#ff4101" /></svg>)
const More = () => (<svg width="18" height="4" viewBox="0 0 18 4" fill="none"><circle cx="2" cy="2" r="1.6" fill="#fff" /><circle cx="9" cy="2" r="1.6" fill="#fff" /><circle cx="16" cy="2" r="1.6" fill="#fff" /></svg>)

const BADGE = { alert: 'ALERT', charging: 'CHARGING', normal: 'NORMAL' }

function Modules({ on, total }) {
  return (
    <span className="st-mods">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={'st-dot ' + (i < on ? 'st-dot-on' : 'st-dot-off')} />
      ))}
      <span className="st-mods-n">{on}/{total}</span>
    </span>
  )
}

function SiteCard({ s, active, onClick }) {
  return (
    <button className={'st-card' + (active ? ' on' : '')} onClick={onClick}>
      <div className="st-card-head">
        <div>
          <div className="st-name">{s.name}</div>
          <div className="st-grid">{s.grid}</div>
        </div>
        <span className={'st-badge st-badge-' + s.status}>{BADGE[s.status]}</span>
      </div>

      {s.outage && (
        <>
          <div className="st-outage"><span>{s.outage.text}</span><Bolt /><span className="st-outage-x"><Chevron /></span></div>
          <div className="st-bar"><span className="st-bar-fill" style={{ width: s.outage.charge + '%' }}><b>{s.outage.charge}<span>%</span></b></span></div>
        </>
      )}

      <div className="st-rows">
        <div className="st-row"><span className="st-k">Active modules</span><Modules on={s.modules.on} total={s.modules.total} /></div>
        <div className="st-row"><span className="st-k">SoC</span><span className="st-v">{s.soc}%</span></div>
        <div className="st-row"><span className="st-k">Last event</span><span className="st-v">{s.lastEvent}</span></div>
      </div>

      {s.assignment && (
        <div className="st-assign">
          <span className="st-avatar" />
          <div className="st-assign-body">
            <div className="st-assign-name"><b>{s.assignment.name}</b> {s.assignment.note}</div>
            <div className="st-assign-state">{s.assignment.state}</div>
          </div>
          <span className="st-assign-more"><More /></span>
        </div>
      )}
    </button>
  )
}

export default function SitesList() {
  const [data, setData] = useState(null)
  const [sel, setSel] = useState('S1')
  const [q, setQ] = useState('')
  useEffect(() => { api.getSites().then((d) => { setData(d); setSel(d.sites[0]?.id) }) }, [])
  const sites = data ? data.sites.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())) : []

  return (
    <div className="st-page">
      <header className="st-topbar">
        <div className="st-brand"><Logo /></div>
        <nav className="st-topnav"><button className="st-topnav-link active">Overview</button><button className="st-topnav-link">Projects</button></nav>
        <div className="st-topbar-right"><span className="st-bell" /><span className="st-avatar-nav" /></div>
      </header>

      <div className="st-body">
        <aside className="st-panel">
          <div className="st-panel-head"><span>{data ? data.total : '—'} Locations</span><Chevron /></div>
          <div className="st-list">
            {sites.map((s) => (
              <SiteCard key={s.id} s={s} active={s.id === sel} onClick={() => setSel(s.id)} />
            ))}
            {data && !sites.length && <p className="st-empty">No sites match “{q}”.</p>}
          </div>
        </aside>

        <section className="st-map">
          <div className="st-map-grid" />
          <div className="st-map-img" style={{ backgroundImage: `url(${mapImg})` }} />
          {data && data.sites.map((s) => (
            <button key={s.id} className={'st-pin st-pin-' + s.status + (s.id === sel ? ' on' : '')} style={{ left: s.pin.x + '%', top: s.pin.y + '%' }} onClick={() => setSel(s.id)} title={s.name} />
          ))}

          <div className="st-search">
            <input placeholder="Search Location" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="st-search-go"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="#fff" strokeWidth="1.4" /><path d="M11 11l3 3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg></button>
            <button className="st-filter"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 8h8M6 12h4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg></button>
          </div>

          {data && data.installment && (
            <div className="st-install">
              <div className="st-install-head">
                <span className="st-install-title">Next Installment</span>
                <span className="st-install-page"><button>‹</button>{data.installment.index} of {data.installment.total}<button>›</button></span>
              </div>
              <div className="st-install-name">{data.installment.name}</div>
              <div className="st-install-addr">{data.installment.address}</div>
              <div className="st-install-rows">
                <div className="st-install-row"><span>Contact Person</span><span>{data.installment.contact}</span></div>
                <div className="st-install-row"><span>Modules</span><span>{data.installment.modules}</span></div>
                <div className="st-install-row"><span>Date</span><span>{data.installment.date}</span></div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
