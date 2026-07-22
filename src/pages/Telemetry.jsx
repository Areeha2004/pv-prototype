// AI-EDITABLE — Battery telemetry page: fleet summary, state filter, unit table
// and a state-of-charge trend for the selected unit. Backed by the mock api
// (src/mock). Prototype states: All good / Charging / Error / No event.
import { useEffect, useState } from 'react'
import Card, { StatCard } from '../components/Card.jsx'
import Table from '../components/Table.jsx'
import Select from '../components/Select.jsx'
import { api } from '../mock/api.js'

const badge = (s) => `badge badge-${String(s).toLowerCase().replace(/\s+/g, '-')}`
const socTone = (n) => (n >= 60 ? '' : n >= 25 ? ' warn' : ' bad')

function Soc({ value }) {
  return (
    <div className="soc">
      <div className="soc-track"><div className={'soc-fill' + socTone(value)} style={{ width: value + '%' }} /></div>
      <span className="soc-val">{value}%</span>
    </div>
  )
}

export default function Telemetry() {
  const [summary, setSummary] = useState(null)
  const [states, setStates] = useState([])
  const [units, setUnits] = useState([])
  const [events, setEvents] = useState([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getBatterySummary(), api.getBatteryStates(), api.getBatteryUnits(), api.getBatteryEvents()]).then(([s, st, u, ev]) => {
      setSummary(s)
      setStates(st)
      setUnits(u)
      setEvents(ev)
      setSelected(u[0] || null)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    api.getBatteryUnits(filter || undefined).then(setUnits)
  }, [filter])

  useEffect(() => {
    if (selected) api.getBatteryHistory(selected.id).then(setHistory)
  }, [selected])

  if (loading) return <div className="loading">Loading telemetry…</div>

  const peak = Math.max(100, ...history.map((h) => h.soc))

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Units monitored" value={summary.total} delta={`avg ${summary.avgSoc}% charge`} />
        <StatCard label="All good" value={summary.allGood} tone="up" />
        <StatCard label="Charging" value={summary.charging} />
        <StatCard label="Errors" value={summary.error} delta={summary.noEvent + ' with no event'} tone={summary.error ? 'down' : undefined} />
      </div>

      <Card
        title="Battery units"
        actions={
          <Select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            options={[{ value: '', label: 'All states' }, ...states.map((s) => ({ value: s.label, label: s.label }))]}
          />
        }
      >
        <Table
          columns={[
            {
              key: 'id',
              label: 'Unit',
              render: (r) => (
                <button
                  onClick={() => setSelected(r)}
                  style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: selected && selected.id === r.id ? 'var(--lt-purple)' : 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}
                >
                  {r.id}
                </button>
              ),
            },
            { key: 'site', label: 'Site' },
            { key: 'state', label: 'State', render: (r) => <span className={badge(r.state)}>{r.state}</span> },
            { key: 'soc', label: 'Charge', render: (r) => <Soc value={r.soc} /> },
            { key: 'voltage', label: 'Voltage', align: 'right', render: (r) => r.voltage.toFixed(1) + ' V' },
            { key: 'tempC', label: 'Temp', align: 'right', render: (r) => r.tempC + '°C' },
            { key: 'runtimeMin', label: 'Runtime', align: 'right', render: (r) => r.runtimeMin + ' min' },
          ]}
          rows={units}
          empty="No units in this state"
        />
      </Card>

      {selected && (
        <Card title={`State of charge — ${selected.id} · ${selected.site}`}>
          <div className="spark">
            {history.map((h) => (
              <div key={h.t} className="spark-bar" style={{ height: Math.max(2, (h.soc / peak) * 100) + '%' }} title={`${h.t} · ${h.soc}%`} />
            ))}
          </div>
          <div className="spark-labels">{history.map((h) => <span key={h.t}>{h.t}</span>)}</div>
          <p className="field-hint" style={{ marginTop: 10 }}>Last event: {selected.lastEvent}</p>
        </Card>
      )}

      <Card title="Recent events">
        <Table
          columns={[
            { key: 'at', label: 'Time', render: (r) => new Date(r.at).toLocaleString() },
            { key: 'unit', label: 'Unit' },
            { key: 'site', label: 'Site' },
            { key: 'severity', label: 'Severity', render: (r) => <span className={badge(r.severity)}>{r.severity}</span> },
            { key: 'message', label: 'Message' },
          ]}
          rows={events}
          empty="No events"
        />
      </Card>
    </>
  )
}
