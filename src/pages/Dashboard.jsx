// AI-EDITABLE — Overview page: pipeline KPIs, projects table, recent proposals,
// add-project modal. Backed by the mock api (src/mock).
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
const kw = (n) => Number(n).toLocaleString('en-US') + ' kW'
const badge = (s) => `badge badge-${s.toLowerCase().replace(/\s+/g, '-')}`

export default function Dashboard() {
  const [statsData, setStatsData] = useState(null)
  const [projects, setProjects] = useState([])
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [draft, setDraft] = useState({ client: '', site: '', capacityKw: '', voltage: '480' })

  useEffect(() => {
    Promise.all([api.getStats(), api.getProjects(), api.getProposals()]).then(([s, p, pr]) => {
      setStatsData(s)
      setProjects(p)
      setProposals(pr)
      setLoading(false)
    })
  }, [])

  async function addProject() {
    if (!draft.client || !draft.site) return
    const created = await api.addProject({ ...draft, capacityKw: Number(draft.capacityKw) || 0, voltage: Number(draft.voltage) })
    setProjects((prev) => [created, ...prev])
    setShowAdd(false)
    setDraft({ client: '', site: '', capacityKw: '', voltage: '480' })
  }

  if (loading) return <div className="loading">Loading overview…</div>

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Pipeline value" value={money(statsData.pipelineValue)} delta={statsData.pipelineDelta} tone="up" />
        <StatCard label="Active proposals" value={statsData.activeProposals} delta={statsData.proposalsDelta} tone="up" />
        <StatCard label="Total capacity" value={statsData.totalCapacityMw + ' MW'} delta={statsData.capacityDelta} />
        <StatCard label="Win rate" value={statsData.winRate + '%'} delta={statsData.winRateDelta} tone="up" />
      </div>

      <Card
        title="Projects"
        actions={<Button size="sm" onClick={() => setShowAdd(true)}>New project</Button>}
      >
        <Table
          columns={[
            { key: 'client', label: 'Client' },
            { key: 'site', label: 'Site' },
            { key: 'capacityKw', label: 'Capacity', render: (row) => kw(row.capacityKw) },
            { key: 'voltage', label: 'Voltage', render: (row) => row.voltage + ' V' },
            { key: 'status', label: 'Status', render: (row) => <span className={badge(row.status)}>{row.status}</span> },
            { key: 'value', label: 'Value', align: 'right', render: (row) => money(row.value) },
          ]}
          rows={projects}
        />
      </Card>

      <Card title="Recent proposals">
        <Table
          columns={[
            { key: 'id', label: 'Proposal' },
            { key: 'client', label: 'Client' },
            { key: 'date', label: 'Date' },
            { key: 'status', label: 'Status', render: (row) => <span className={badge(row.status)}>{row.status}</span> },
            { key: 'amount', label: 'Amount', align: 'right', render: (row) => money(row.amount) },
          ]}
          rows={proposals}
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
            <Input label="Client" value={draft.client} onChange={(e) => setDraft({ ...draft, client: e.target.value })} placeholder="Aureon Cloud" />
            <Input label="Site" value={draft.site} onChange={(e) => setDraft({ ...draft, site: e.target.value })} placeholder="Reno DC-2" />
          </FormRow>
          <FormRow>
            <Input label="Capacity (kW)" type="number" min="0" step="100" value={draft.capacityKw} onChange={(e) => setDraft({ ...draft, capacityKw: e.target.value })} placeholder="4800" />
            <Select
              label="Voltage"
              value={draft.voltage}
              onChange={(e) => setDraft({ ...draft, voltage: e.target.value })}
              options={[
                { value: '208', label: '208 V' },
                { value: '400', label: '400 V' },
                { value: '480', label: '480 V' },
              ]}
            />
          </FormRow>
        </Form>
      </Modal>
    </>
  )
}
