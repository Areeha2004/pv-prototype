// AI-EDITABLE — "Frame 1321314863" (Projects list) imported from Figma.
// Full-bleed standalone page (1712x1014). Colours are taken verbatim from the
// Figma spec, not the app theme. Backed by the mock API (api.getProjects()).
import { useState, useEffect } from 'react'
import { api } from '../mock/api.js'

// Status codes -> the label shown in the Figma frame.
const STATUS_LABEL = {
  'QUOTE SENT': 'Proposal',
  'PO RECEIVED': 'PO Received',
  'PROCESSING': 'Processing',
  'SHIPPED': 'Shipped',
  'INSTALLED': 'Installed',
}

// Sort options cycled through by the "Sort by" control.
const SORT_OPTIONS = [
  { key: 'date', label: 'Date' },
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
  { key: 'modules', label: 'Modules' },
]

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
)
const KanbanIcon = () => (
  <svg width="21" height="21" viewBox="0 0 21 21" fill="none"><rect x="3" y="3" width="4" height="15" rx="1" stroke="#dbd2ff" strokeWidth="1.4"/><rect x="9" y="3" width="4" height="15" rx="1" stroke="#dbd2ff" strokeWidth="1.4"/><rect x="15" y="3" width="3" height="15" rx="1" stroke="#dbd2ff" strokeWidth="1.4"/></svg>
)
const ListIcon = () => (
  <svg width="21" height="21" viewBox="0 0 21 21" fill="none"><rect x="3" y="3" width="15" height="15" rx="2" stroke="#dbd2ff" strokeWidth="1.4"/><path d="M6 7.5h9M6 10.5h9M6 13.5h6" stroke="#dbd2ff" strokeWidth="1.4" strokeLinecap="round"/></svg>
)
const MoreIcon = () => (
  <svg width="18" height="4" viewBox="0 0 18 4" fill="none"><circle cx="2" cy="2" r="1.6" fill="#dbd2ff"/><circle cx="9" cy="2" r="1.6" fill="#dbd2ff"/><circle cx="16" cy="2" r="1.6" fill="#dbd2ff"/></svg>
)

// Rank used when sorting by pipeline status (follows the real ProjectStatus order).
const STATUS_RANK = { 'QUOTE SENT': 0, 'PO RECEIVED': 1, 'PROCESSING': 2, 'SHIPPED': 3, 'INSTALLED': 4 }

function sortProjects(list, key) {
  const rows = [...list]
  switch (key) {
    case 'name':
      rows.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'status':
      rows.sort((a, b) => (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99))
      break
    case 'modules':
      rows.sort((a, b) => b.modules - a.modules)
      break
    case 'date':
    default:
      // preserve incoming (API) order for date
      break
  }
  return rows
}

export default function ProjectsList() {
  const [projects, setProjects] = useState([])
  const [view, setView] = useState('list')
  const [sortKey, setSortKey] = useState('date')
  const [menuFor, setMenuFor] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', address: '', contactPerson: '', modules: '' })

  useEffect(() => { api.getProjects().then(setProjects) }, [])

  const rows = sortProjects(projects, sortKey)
  const currentSort = SORT_OPTIONS.find((o) => o.key === sortKey) || SORT_OPTIONS[0]

  function cycleSort() {
    const idx = SORT_OPTIONS.findIndex((o) => o.key === sortKey)
    setSortKey(SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length].key)
  }

  function openNew() {
    setForm({ name: '', address: '', contactPerson: '', modules: '' })
    setModalOpen(true)
  }

  async function submitNew(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    const created = await api.addProject({
      name: form.name.trim(),
      address: form.address.trim(),
      contactPerson: form.contactPerson.trim(),
      modules: Number(form.modules) || 0,
    })
    setProjects((prev) => [created, ...prev])
    setSaving(false)
    setModalOpen(false)
  }

  return (
    <div className="pl-frame">
      <div className="pl-inner">
        <header className="pl-head">
          <div className="pl-hero">
            <h1 className="pl-title">Projects</h1>
            <span className="pl-subtitle">{projects.length} items</span>
          </div>

          <div className="pl-controls">
            <div className="pl-sort">
              <span className="pl-sort-label">Sort by</span>
              <button className="pl-sort-value" onClick={cycleSort}>{currentSort.label} <ChevronDown /></button>
            </div>

            <div className="pl-viewas">
              <span className="pl-viewas-label">View as</span>
              <div className="pl-view-toggle">
                <button className={'pl-view-btn' + (view === 'kanban' ? ' active' : '')} onClick={() => setView('kanban')}><KanbanIcon /></button>
                <button className={'pl-view-btn' + (view === 'list' ? ' active' : '')} onClick={() => setView('list')}><ListIcon /></button>
              </div>
            </div>

            <button className="pl-newbtn" onClick={openNew}>New Project</button>
          </div>
        </header>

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
          {rows.map((p) => (
            <div className="pl-row-wrap" key={p.id}>
              <div className="pl-row">
                <span className="pl-cell-name">{p.name}</span>
                <span className="pl-cell">{p.address}</span>
                <span className="pl-cell">{STATUS_LABEL[p.status] || p.status}</span>
                <span className="pl-cell">{p.modules}</span>
                <span className="pl-cell">{p.date}</span>
                <span className="pl-cell">{p.contactPerson}</span>
                <span className="pl-cell-actions"><button className="pl-more" onClick={() => setMenuFor(menuFor === p.id ? null : p.id)}><MoreIcon /></button></span>
              </div>
              <div className="pl-divider" />
            </div>
          ))}
        </div>
      </div>

      {menuFor && (
        <div className="ss-modal" onClick={() => setMenuFor(null)}>
          <div className="ss-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="ss-modal-title">{(projects.find((x) => x.id === menuFor) || {}).name}</h3>
            <div className="ss-modal-actions">
              <button className="ss-btn ss-btn-outline" onClick={() => setMenuFor(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="ss-modal" onClick={() => setModalOpen(false)}>
          <form className="ss-modal-card" onClick={(e) => e.stopPropagation()} onSubmit={submitNew}>
            <h3 className="ss-modal-title">New Project</h3>
            <label className="ss-field-label">Name</label>
            <input className="ss-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            <label className="ss-field-label">Address</label>
            <input className="ss-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <label className="ss-field-label">Contact Person</label>
            <input className="ss-field" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            <label className="ss-field-label">Modules</label>
            <input className="ss-field" type="number" min="0" value={form.modules} onChange={(e) => setForm({ ...form, modules: e.target.value })} />
            <div className="ss-modal-actions">
              <button type="button" className="ss-btn ss-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="ss-btn ss-btn-primary" disabled={saving || !form.name.trim()}>{saving ? 'Saving…' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
