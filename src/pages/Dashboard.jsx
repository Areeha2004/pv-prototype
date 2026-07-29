// AI-EDITABLE — Overview page: pipeline KPIs, projects table, recent documents,
// new-project modal. Backed by the mock api (src/mock).
// Project fields mirror the real ProjectCardVM contract.
import { useEffect, useState } from 'react'
import Card, { StatCard } from '../components/Card.jsx'
import Table from '../components/Table.jsx'
import Button from '../components/Button.jsx'
import Input from '../components/Input.jsx'
import Select from '../components/Select.jsx'
import Modal from '../components/Modal.jsx'
import Form, { FormRow } from '../components/Form.jsx'
import { api } from '../mock/api.js'

const money = (n) => '$' + Number(n).toLocaleString('en-US')
const badge = (s) => `badge badge-${String(s).toLowerCase().replace(/\s+/g, '-')}`

const Logo = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>)
function DsNav() {
  return (
    <header className="ss-topbar">
      <div className="ss-logo"><Logo /></div>
      <nav className="ss-nav"><button className="ss-nav-link active">Overview</button><button className="ss-nav-link">Projects</button></nav>
      <div className="ss-topbar-right"><span className="ss-avatar" /></div>
    </header>
  )
}

export default function Dashboard() {
  const [statsData, setStatsData] = useState(null)
  const [projects, setProjects] = useState([])
  const [documents, setDocuments] = useState([])
  const [statuses, setStatuses] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState({ name: '', address: '', contactPerson: '', modules: '' })

  useEffect(() => {
    Promise.all([api.getStats(), api.getProjects(), api.getDocuments(), api.getProjectStatuses()]).then(([s, p, d, st]) => {
      setStatsData(s)
      setProjects(p)
      setDocuments(d)
      setStatuses(st)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    api.getProjects(filter || undefined).then(setProjects)
  }, [filter])

  async function addProject() {
    if (!draft.name || !draft.address) return
    const created = await api.addProject({ ...draft, modules: Number(draft.modules) || 0 })
    setProjects((prev) => [created, ...prev])
    setShowAdd(false)
    setDraft({ name: '', address: '', contactPerson: '', modules: '' })
  }

  if (loading) return (<div className="ds-page"><DsNav /><div className="content"><div className="loading">Loading overview…</div></div></div>)

  return (
    <div className="ds-page">
      <DsNav />
      <div className="pagehead"><h1 className="pagehead-title">Overview</h1></div>
      <div className="content">
      <div className="stat-grid">
        <StatCard label="Pipeline value" value={money(statsData.pipelineValue)} delta={statsData.pipelineDelta} tone="up" />
        <StatCard label="Active projects" value={statsData.activeProjects} delta={statsData.projectsDelta} tone="up" />
        <StatCard label="Total capacity" value={statsData.totalCapacityMw + ' MW'} delta={statsData.capacityDelta} />
        <StatCard label="Win rate" value={statsData.winRate + '%'} delta={statsData.winRateDelta} tone="up" />
      </div>

      <Card
        title="Projects"
        actions={
          <>
            <Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              options={[{ value: '', label: 'All statuses' }, ...statuses.map((s) => ({ value: s, label: s }))]}
            />
            <Button size="sm" onClick={() => setShowAdd(true)}>New project</Button>
          </>
        }
      >
        <Table
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'address', label: 'Address' },
            { key: 'status', label: 'Status', render: (r) => <span className={badge(r.status)}>{r.status}</span> },
            { key: 'modules', label: 'Modules', align: 'right' },
            { key: 'date', label: 'Date' },
            { key: 'contactPerson', label: 'Contact person' },
          ]}
          rows={projects}
          empty="No projects with this status"
        />
      </Card>

      <Card title="Recent documents">
        <Table
          columns={[
            { key: 'id', label: 'Document' },
            { key: 'name', label: 'Name' },
            { key: 'type', label: 'Type', render: (r) => <span className={badge(r.type)}>{r.type.replace(/_/g, ' ')}</span> },
            { key: 'format', label: 'Format' },
            { key: 'createdAt', label: 'Created', align: 'right', render: (r) => new Date(r.createdAt).toLocaleDateString() },
          ]}
          rows={documents}
        />
      </Card>

      <Modal
        open={showAdd}
        title="New project"
        onClose={() => setShowAdd(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={addProject}>Create project</Button>
          </>
        }
      >
        <Form onSubmit={addProject}>
          <FormRow>
            <Input label="Project name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Big Data Center" />
            <Input label="Address" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} placeholder="Happy Street 8, NY" />
          </FormRow>
          <FormRow>
            <Input label="Contact person" value={draft.contactPerson} onChange={(e) => setDraft({ ...draft, contactPerson: e.target.value })} placeholder="Sarah Adams" />
            <Input label="Modules" type="number" min="0" value={draft.modules} onChange={(e) => setDraft({ ...draft, modules: e.target.value })} placeholder="6" />
          </FormRow>
        </Form>
      </Modal>
      </div>
    </div>
  )
}
