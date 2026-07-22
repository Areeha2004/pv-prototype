// AI-EDITABLE — Power sizing calculator: pick a power system + redundancy,
// enter the IT load, and see required capacity, phase current, units and an
// estimated cost, with a sizing breakdown. Backed by the mock api (src/mock).
import { useEffect, useMemo, useState } from 'react'
import Card, { StatCard } from '../components/Card.jsx'
import Table from '../components/Table.jsx'
import Input from '../components/Input.jsx'
import Select from '../components/Select.jsx'
import Form, { FormRow } from '../components/Form.jsx'
import { api } from '../mock/api.js'

const money = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 })
const kw = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' kW'

export default function Calculator() {
  const [systems, setSystems] = useState([])
  const [modes, setModes] = useState([])
  const [systemId, setSystemId] = useState('')
  const [modeId, setModeId] = useState('N+1')
  const [load, setLoad] = useState(4800)
  const [pf, setPf] = useState(0.9)

  useEffect(() => {
    Promise.all([api.getPowerSystems(), api.getRedundancyModes()]).then(([sys, md]) => {
      setSystems(sys)
      setModes(md)
      if (sys.length) setSystemId(sys[0].id)
    })
  }, [])

  const system = systems.find((s) => s.id === systemId)
  const mode = modes.find((m) => m.id === modeId)

  const result = useMemo(() => {
    if (!system || !mode) return null
    const itLoad = Math.max(0, Number(load) || 0)
    const powerFactor = Math.min(1, Math.max(0.5, Number(pf) || 0.9))
    const redundancyFactor = mode.factor
    const withRedundancy = itLoad * redundancyFactor
    const required = withRedundancy / (system.efficiency / 100)
    const current = (required * 1000) / (Math.sqrt(3) * system.voltage * powerFactor)
    const units = Math.max(1, Math.ceil(required / system.unitCapacityKw))
    const cost = required * system.costPerKw
    const breakdown = [
      { id: 1, item: 'IT load', detail: 'Entered load', value: kw(itLoad) },
      { id: 2, item: 'Redundancy', detail: mode.label, value: '×' + redundancyFactor },
      { id: 3, item: 'Efficiency', detail: system.label + ' @ ' + system.efficiency + '%', value: kw(required - withRedundancy) + ' losses' },
      { id: 4, item: 'Required capacity', detail: 'After redundancy + losses', value: kw(required) },
      { id: 5, item: 'Phase current', detail: system.voltage + ' V, pf ' + powerFactor, value: Math.round(current).toLocaleString() + ' A' },
      { id: 6, item: 'Units', detail: system.unitCapacityKw + ' kW each', value: units + ' × ' + system.label.split(' — ')[0] },
    ]
    return { required, current, units, cost, breakdown }
  }, [system, mode, load, pf])

  return (
    <>
      <Card title="Sizing inputs">
        <Form onSubmit={() => {}}>
          <FormRow>
            <Select
              label="Power system"
              value={systemId}
              onChange={(e) => setSystemId(e.target.value)}
              options={systems.map((s) => ({ value: s.id, label: `${s.label} · ${s.efficiency}%` }))}
            />
            <Select
              label="Redundancy"
              value={modeId}
              onChange={(e) => setModeId(e.target.value)}
              options={modes.map((m) => ({ value: m.id, label: m.label }))}
            />
          </FormRow>
          <FormRow>
            <Input label="IT load (kW)" type="number" min="0" step="100" value={load} onChange={(e) => setLoad(e.target.value)} />
            <Input label="Power factor" type="number" min="0.5" max="1" step="0.01" value={pf} onChange={(e) => setPf(e.target.value)} />
          </FormRow>
        </Form>
      </Card>

      {result && (
        <>
          <div className="stat-grid stat-grid-3">
            <StatCard label="Required capacity" value={kw(result.required)} delta={mode.label + ' redundancy'} />
            <StatCard label="Phase current" value={Math.round(result.current).toLocaleString() + ' A'} delta={system.voltage + ' V'} />
            <StatCard label="Estimated cost" value={money(result.cost)} delta={result.units + ' unit(s)'} />
          </div>

          <Card title="Sizing breakdown">
            <Table
              columns={[
                { key: 'item', label: 'Step' },
                { key: 'detail', label: 'Basis' },
                { key: 'value', label: 'Result', align: 'right' },
              ]}
              rows={result.breakdown}
            />
          </Card>
        </>
      )}
    </>
  )
}
