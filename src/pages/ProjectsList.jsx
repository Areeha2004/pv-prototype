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

export default function ProjectsList() {
  const [rows, setRows] = useState([])
  const [view, setView] = useState('list')

  useEffect(() => { api.getProjects().then(setRows) }, [])

  return (
    <div className="pl-page">
      <div className="pl-inner">
        <div className="pl-head">
          <div className="pl-hero">
            <h1 className="pl-title">Projects</h1>
            <span className="pl-subtitle">45 items</span>
          </div>

          <div className="pl-controls">
            <div className="pl-sort">
              <span className="pl-sort-label">Sort by</span>
              <button className="pl-sort-value">Date <ChevronDown /></button>
            </div>

            <div className="pl-viewas">
              <span className="pl-viewas-label">View as</span>
              <div className="pl-view-toggle">
                <button className={'pl-view-btn' + (view === 'kanban' ? ' active' : '')} onClick={() => setView('kanban')}><KanbanIcon /></button>
                <button className={'pl-view-btn' + (view === 'list' ? ' active' : '')} onClick={() => setView('list')}><ListIcon /></button>
              </div>
            </div>

            <button className="pl-newbtn">New Project</button>
          </div>
        </div>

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
          {rows.map((r) => (
            <div className="pl-row-wrap" key={r.id}>
              <div className="pl-row">
                <span className="pl-cell-name">{r.name}</span>
                <span className="pl-cell">{r.address}</span>
                <span className="pl-cell">{STATUS_LABEL[r.status] || r.status}</span>
                <span className="pl-cell">{r.modules}</span>
                <span className="pl-cell">{r.date}</span>
                <span className="pl-cell">{r.contactPerson}</span>
                <span className="pl-cell-actions"><button className="pl-more"><MoreHoriz /></button></span>
              </div>
              <div className="pl-divider" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
