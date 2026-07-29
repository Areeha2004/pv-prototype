// AI-EDITABLE — Company Detail (admin). Company info + Locations/Users tabs,
// with a company switcher and a working "Add location". Data via the mock API
// (api.getCompanies / api.getCompany / api.addLocation) — @pv/shared Company/User.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
const Edit = () => (<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2.5l2.5 2.5L6 12.5 3 13l.5-3L11 2.5z" /></svg>)

function Info({ label, value }) {
  return (<div className="co-info-row"><div className="co-info-l">{label}</div><div className="co-info-v">{value}</div></div>)
}

export default function CompanyDetail() {
  const [companies, setCompanies] = useState([])
  const [company, setCompany] = useState(null)
  const [tab, setTab] = useState('locations')
  const [adding, setAdding] = useState(false)
  const [addr, setAddr] = useState('')

  useEffect(() => { api.getCompanies().then((cs) => { setCompanies(cs); setCompany(cs[0]) }) }, [])

  async function pick(id) { setAdding(false); setTab('locations'); setCompany(await api.getCompany(id)) }
  async function addLoc() {
    if (!addr.trim()) return
    await api.addLocation(company.id, addr.trim())
    setCompany(await api.getCompany(company.id)); setAddr(''); setAdding(false)
  }

  const Nav = (
    <header className="ss-topbar">
      <div className="ss-logo"><Logo /></div>
      <nav className="ss-nav"><button className="ss-nav-link">Overview</button><button className="ss-nav-link active">Projects</button></nav>
      <div className="ss-topbar-right"><span className="ss-avatar" /></div>
    </header>
  )
  if (!company) return (<div className="co-page">{Nav}<p className="ss-loading" style={{ padding: 40 }}>Loading company…</p></div>)

  return (
    <div className="co-page">
      {Nav}
      <div className="co-subnav">
        <button className="co-subnav-link active">Companies</button>
        <button className="co-subnav-link">Users</button>
      </div>

      <div className="co-hero">
        <div className="co-hero-top">
          <h1 className="co-title">{company.name} Detail</h1>
          {companies.length > 1 && (
            <select className="co-switch" value={company.id} onChange={(e) => pick(e.target.value)}>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
        </div>

        <div className="co-cols">
          <div className="co-info">
            <button className="co-edit">Edit <Edit /></button>
            <Info label="Company" value={company.name} />
            <Info label="Primary contact email" value={company.contactEmail} />
            <Info label="Company Address" value={company.address} />
            <Info label="Company Phone" value={company.phone} />
          </div>

          <div className="co-panel">
            <div className="co-panel-head">
              <div className="co-tabs">
                <button className={'co-tab' + (tab === 'locations' ? ' on' : '')} onClick={() => setTab('locations')}>LOCATIONS</button>
                <button className={'co-tab' + (tab === 'users' ? ' on' : '')} onClick={() => setTab('users')}>USERS</button>
              </div>
              {tab === 'locations' && <button className="co-add" onClick={() => setAdding(true)}>ADD LOCATION</button>}
            </div>

            {tab === 'locations' ? (
              <div className="co-list">
                <div className="co-list-head"><span>NAME</span><span>ADDRESS</span></div>
                {adding && (
                  <div className="co-addrow">
                    <input className="co-addr-input" autoFocus placeholder="New location address…" value={addr} onChange={(e) => setAddr(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addLoc()} />
                    <button className="co-addr-save" onClick={addLoc}>Add</button>
                  </div>
                )}
                {company.locations.map((l) => (
                  <div className="co-row" key={l.id}><span className="co-row-name">{l.name}</span><span className="co-row-addr">{l.address}</span></div>
                ))}
              </div>
            ) : (
              <div className="co-list">
                <div className="co-list-head co-users-head"><span>NAME</span><span>EMAIL</span><span>ROLE</span></div>
                {company.users.map((u) => (
                  <div className="co-row co-users-row" key={u.id}>
                    <span className="co-row-name">{u.name}</span>
                    <span className="co-row-addr">{u.email}</span>
                    <span className={'co-role co-role-' + u.role.toLowerCase()}>{u.role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
