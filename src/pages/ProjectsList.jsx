// AI-EDITABLE — Projects list (Figma import "Frame 1321314863").
// Full-bleed standalone screen. Colours taken verbatim from the Figma spec.
// Data comes from the mock API (src/mock/api.js).
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

// project status enum -> display label used in the frame
const STATUS_LABEL = {
  'QUOTE SENT': 'Proposal',
  'PO RECEIVED': 'PO Received',
  'PROCESSING': 'Processing',
  'SHIPPED': 'Shipped',
  'INSTALLED': 'Installed',
}
// kanban column order + accent colour per pipeline stage
const STAGES = [
  { key: 'QUOTE SENT', accent: '#8a7bff' },
  { key: 'PO RECEIVED', accent: '#00a4e4' },
  { key: 'PROCESSING', accent: '#ffbf10' },
  { key: 'SHIPPED', accent: '#ff8a3d' },
  { key: 'INSTALLED', accent: '#37d67a' },
]

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const KanbanIcon = ({ color = '#dbd2ff' }) => (
  <svg width="21" height="21" viewBox="0 0 21 21" fill="none">
    <rect x="2" y="3" width="5" height="15" rx="1" stroke={color} strokeWidth="1.4" />
    <rect x="9" y="3" width="5" height="10" rx="1" stroke={color} strokeWidth="1.4" />
  </svg>
)
const ListIcon = ({ color = '#dbd2ff' }) => (
  <svg width="21" height="21" viewBox="0 0 21 21" fill="none">
    <rect x="2" y="3" width="17" height="15" rx="1.5" stroke={color} strokeWidth="1.4" />
    <path d="M6 8h9M6 12h9" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)
const MoreHoriz = () => (
  <svg width="17" height="4" viewBox="0 0 17 4" fill="none">
    <circle cx="2" cy="2" r="1.6" fill="#dbd2ff" />
    <circle cx="8.5" cy="2" r="1.6" fill="#dbd2ff" />
    <circle cx="15" cy="2" r="1.6" fill="#dbd2ff" />
  </svg>
)

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const dateKey = (r) => {
  const m = String(r.date || '').toLowerCase().match(/(\d+)\w*\s+([a-z]+)/)
  if (!m) return 0
  return (MONTHS.indexOf(m[2]) + 1) * 100 + Number(m[1])
}
const SORTS = {
  date: { label: 'Date', cmp: (a, b) => dateKey(a) - dateKey(b) },
  name: { label: 'Name', cmp: (a, b) => a.name.localeCompare(b.name) },
  status: { label: 'Status', cmp: (a, b) => STAGES.findIndex((s) => s.key === a.status) - STAGES.findIndex((s) => s.key === b.status) },
}
const SORT_KEYS = Object.keys(SORTS)

export default function ProjectsList() {
  const [rows, setRows] = useState([])
  const [view, setView] = useState('list')
  const [sort, setSort] = useState('date')
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState({ name: '', address: '', contactPerson: '', modules: '' })
  const [menu, setMenu] = useState(null)

  useEffect(() => { api.getProjects().then(setRows) }, [])

  const sorted = [...rows].sort(SORTS[sort].cmp)
  const cycleSort = () => setSort((s) => SORT_KEYS[(SORT_KEYS.indexOf(s) + 1) % SORT_KEYS.length])
  async function addProject() {
    if (!draft.name.trim() || !draft.address.trim()) return
    const created = await api.addProject({ ...draft, modules: Number(draft.modules) || 0 })
    setRows((prev) => [created, ...prev])
    setShowAdd(false); setDraft({ name: '', address: '', contactPerson: '', modules: '' })
  }
  // advance a project one stage down the pipeline / remove it
  const STAGE_KEYS = STAGES.map((s) => s.key)
  function advance(r) {
    const next = STAGE_KEYS[Math.min(STAGE_KEYS.indexOf(r.status) + 1, STAGE_KEYS.length - 1)]
    setRows((prev) => prev.map((p) => (p.id === r.id ? { ...p, status: next } : p))); setMenu(null)
  }
  function removeProject(r) { setRows((prev) => prev.filter((p) => p.id !== r.id)); setMenu(null) }

  return (
    <div className="pl-page">
      <div className="pl-inner">
        <div className="pl-head">
          <div className="pl-hero">
            <h1 className="pl-title">Projects</h1>
            <span className="pl-subtitle">{rows.length} items</span>
          </div>

          <div className="pl-controls">
            <div className="pl-sort">
              <span className="pl-sort-label">Sort by</span>
              <button className="pl-sort-value" onClick={cycleSort}>{SORTS[sort].label} <ChevronDown /></button>
            </div>

            <div className="pl-viewas">
              <span className="pl-viewas-label">View as</span>
              <div className="pl-view-toggle">
                <button className={'pl-view-btn' + (view === 'kanban' ? ' active' : '')} onClick={() => setView('kanban')}><KanbanIcon /></button>
                <button className={'pl-view-btn' + (view === 'list' ? ' active' : '')} onClick={() => setView('list')}><ListIcon /></button>
              </div>
            </div>

            <button className="pl-newbtn" onClick={() => setShowAdd(true)}>New Project</button>
          </div>
        </div>

        {view === 'list' ? (
          <>
            <div className="pl-colhead">
              <span>NAME</span>
              <span>Address</span>
              <span>STATUS</span>
              <span>MODULES</span>
              <span>DATE</span>
              <span>Contact Person</span>
              <span>ACTIONS</span>
            </div>

            <div className="pl-list">
              {sorted.map((r) => (
                <div className="pl-row-wrap" key={r.id}>
                  <div className="pl-row">
                    <span className="pl-cell-name">{r.name}</span>
                    <span className="pl-cell">{r.address}</span>
                    <span className="pl-cell">{STATUS_LABEL[r.status] || r.status}</span>
                    <span className="pl-cell">{r.modules}</span>
                    <span className="pl-cell">{r.date}</span>
                    <span className="pl-cell">{r.contactPerson}</span>
                    <span className="pl-cell-actions">
                      <button className="pl-more" onClick={() => setMenu(menu === r.id ? null : r.id)}><MoreHoriz /></button>
                      {menu === r.id && (
                        <div className="pl-menu">
                          <button onClick={() => advance(r)} disabled={r.status === 'INSTALLED'}>Advance stage</button>
                          <button className="pl-menu-danger" onClick={() => removeProject(r)}>Delete</button>
                        </div>
                      )}
                    </span>
                  </div>
                  <div className="pl-divider" />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="pl-board">
            {STAGES.map((st) => {
              const items = sorted.filter((r) => r.status === st.key)
              return (
                <div className="pl-col" key={st.key}>
                  <div className="pl-col-head" style={{ '--accent': st.accent }}>
                    <span className="pl-col-dot" />
                    <span className="pl-col-name">{STATUS_LABEL[st.key] || st.key}</span>
                    <span className="pl-col-count">{items.length}</span>
                  </div>
                  <div className="pl-col-body">
                    {items.map((r) => (
                      <div className="pl-card" key={r.id} style={{ '--accent': st.accent }}>
                        <div className="pl-card-name">{r.name}</div>
                        <div className="pl-card-addr">{r.address}</div>
                        <div className="pl-card-foot">
                          <span className="pl-card-mods">{r.modules} modules</span>
                          <span className="pl-card-date">{r.date}</span>
                        </div>
                        <div className="pl-card-contact">{r.contactPerson}</div>
                      </div>
                    ))}
                    {items.length === 0 && <div className="pl-col-empty">No projects</div>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showAdd && (
        <div className="pl-modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="pl-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="pl-modal-title">New Project</h2>
            <label className="pl-mfield"><span>Project name *</span>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Big Data Center" autoFocus /></label>
            <label className="pl-mfield"><span>Address *</span>
              <input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} placeholder="Happy Street 8, NY" /></label>
            <div className="pl-mrow">
              <label className="pl-mfield"><span>Contact person</span>
                <input value={draft.contactPerson} onChange={(e) => setDraft({ ...draft, contactPerson: e.target.value })} placeholder="Sarah Adams" /></label>
              <label className="pl-mfield"><span>Modules</span>
                <input type="number" min="0" value={draft.modules} onChange={(e) => setDraft({ ...draft, modules: e.target.value })} placeholder="6" /></label>
            </div>
            <div className="pl-modal-foot">
              <button className="pl-mbtn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="pl-mbtn" onClick={addProject} disabled={!draft.name.trim() || !draft.address.trim()}>Create project</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
