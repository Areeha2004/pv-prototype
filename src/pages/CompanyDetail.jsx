// AI-EDITABLE — Company Detail (admin), Figma frame 1611-4638 "Super Admin".
// Lime (#ddff00) page: company info on the left, a grey Locations/Users panel on
// the right. Functional company switcher + add-location. Data via the mock API.
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

const Logo = () => (<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
const EditIcon = () => (<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13 3l4 4L7 17H3v-4L13 3z" /></svg>)

function Info({ label, value }) {
  return (<div className="co-info"><div className="co-info-l">{label}</div><div className="co-info-v">{value}</div></div>)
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
    <header className="co-topbar">
      <div className="co-brand"><Logo /></div>
      <nav className="co-topnav"><button className="co-topnav-link">Overview</button><button className="co-topnav-link active">Projects</button></nav>
      <div className="co-topbar-right"><span className="co-bell" /><span className="co-avatar" /></div>
    </header>
  )
  if (!company) return (<div className="co-page">{Nav}<div className="co-lime"><p style={{ padding: 40 }}>Loading…</p></div></div>)

  return (
    <div className="co-page">
      {Nav}
      <div className="co-lime">
        <div className="co-subnav">
          <button className={'co-subnav-link' + (tab !== 'users' ? ' active' : '')} onClick={() => setTab('locations')}>Companies</button>
          <button className={'co-subnav-link' + (tab === 'users' ? ' active' : '')} onClick={() => setTab('users')}>Users</button>
        </div>

        <div className="co-titlerow">
          <h1 className="co-title">{company.name} Detail</h1>
          {companies.length > 1 && (
            <select className="co-switch" value={company.id} onChange={(e) => pick(e.target.value)}>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
        </div>

        <div className="co-cols">
          {/* left: company info */}
          <div className="co-left">
            <button className="co-edit">Edit <EditIcon /></button>
            <Info label="Company" value={company.name} />
            <Info label="Primary contact email" value={company.contactEmail} />
            <Info label="Company Address" value={company.address} />
            <Info label="Company Phone" value={company.phone} />
          </div>

          {/* right: grey Locations / Users panel */}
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
                  <div className="co-row" key={l.id}><span className="co-row-name">{l.name}</span><span className="co-row-v">{l.address}</span></div>
                ))}
              </div>
            ) : (
              <div className="co-list">
                <div className="co-list-head co-users-head"><span>NAME</span><span>EMAIL</span><span>ROLE</span></div>
                {company.users.map((u) => (
                  <div className="co-row co-users-row" key={u.id}>
                    <span className="co-row-name">{u.name}</span>
                    <span className="co-row-v">{u.email}</span>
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
