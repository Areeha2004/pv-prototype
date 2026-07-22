// AI-EDITABLE — UPS sizing page. Inputs mirror the real SizingInput contract
// (loadKw, runtimeMinutes, voltageProfile, modbusTcpIp, room) and the results
// mirror SizingOutput (rackCount, moduleCount, totalWeightKg, padCoverageM2,
// layout, floorWeight). Backed by the mock api (src/mock).
import { useEffect, useState } from 'react'
import Card, { StatCard } from '../components/Card.jsx'
import Table from '../components/Table.jsx'
import Input from '../components/Input.jsx'
import Select from '../components/Select.jsx'
import Form, { FormRow } from '../components/Form.jsx'
import { api } from '../mock/api.js'

const kg = (n) => Number(n).toLocaleString('en-US') + ' kg'

export default function Calculator() {
  const [profiles, setProfiles] = useState([])
  const [rooms, setRooms] = useState([])
  const [input, setInput] = useState({
    loadKw: 250,
    runtimeMinutes: 15,
    voltageProfile: '400V',
    modbusTcpIp: false,
    room: { lengthM: 10, widthM: 6, floorRatingKgPerM2: 750 },
  })
  const [result, setResult] = useState(null)

  useEffect(() => {
    Promise.all([api.getVoltageProfiles(), api.getRoomPresets()]).then(([p, r]) => {
      setProfiles(p)
      setRooms(r)
    })
  }, [])

  useEffect(() => {
    api.computeSizing(input).then(setResult)
  }, [input])

  const set = (patch) => setInput((prev) => ({ ...prev, ...patch }))
  const setRoom = (patch) => setInput((prev) => ({ ...prev, room: { ...prev.room, ...patch } }))

  return (
    <>
      <Card title="UPS configuration">
        <Form onSubmit={() => {}}>
          <FormRow>
            <Input label="Load (kW)" type="number" min="1" max="10000" step="10" value={input.loadKw} onChange={(e) => set({ loadKw: Number(e.target.value) })} />
            <Input label="Runtime (minutes)" type="number" min="1" max="480" step="5" value={input.runtimeMinutes} onChange={(e) => set({ runtimeMinutes: Number(e.target.value) })} />
          </FormRow>
          <FormRow>
            <Select
              label="Voltage profile"
              value={input.voltageProfile}
              onChange={(e) => set({ voltageProfile: e.target.value })}
              options={profiles.map((p) => ({ value: p, label: p }))}
            />
            <Select
              label="Modbus TCP/IP monitoring"
              value={input.modbusTcpIp ? 'yes' : 'no'}
              onChange={(e) => set({ modbusTcpIp: e.target.value === 'yes' })}
              options={[{ value: 'no', label: 'Disabled' }, { value: 'yes', label: 'Enabled' }]}
            />
          </FormRow>
        </Form>
      </Card>

      <Card title="Room">
        <Form onSubmit={() => {}}>
          <FormRow>
            <Select
              label="Preset"
              value=""
              onChange={(e) => {
                const r = rooms.find((x) => x.id === e.target.value)
                if (r) setRoom({ lengthM: r.lengthM, widthM: r.widthM, floorRatingKgPerM2: r.floorRatingKgPerM2 })
              }}
              options={[{ value: '', label: 'Choose a preset…' }, ...rooms.map((r) => ({ value: r.id, label: r.label }))]}
            />
            <Input label="Length (m)" type="number" min="1" step="0.5" value={input.room.lengthM} onChange={(e) => setRoom({ lengthM: Number(e.target.value) })} />
          </FormRow>
          <FormRow>
            <Input label="Width (m)" type="number" min="1" step="0.5" value={input.room.widthM} onChange={(e) => setRoom({ widthM: Number(e.target.value) })} />
            <Input label="Floor rating (kg/m²)" type="number" min="1" step="50" value={input.room.floorRatingKgPerM2} onChange={(e) => setRoom({ floorRatingKgPerM2: Number(e.target.value) })} />
          </FormRow>
        </Form>
      </Card>

      {result && (
        <>
          <div className="stat-grid">
            <StatCard label="Racks" value={result.rackCount} delta={`${result.moduleCount} modules total`} />
            <StatCard label="Modules" value={result.moduleCount} delta={`${result.powerModules} power · ${result.batteryModules} battery`} />
            <StatCard label="Total weight" value={kg(result.totalWeightKg)} />
            <StatCard label="Pad coverage" value={result.padCoverageM2 + ' m²'} delta={`room is ${(input.room.lengthM * input.room.widthM).toFixed(1)} m²`} />
          </div>

          <Card title="Floor weight check">
            <div className="floor-check">
              <div>
                <div className="stat-label">Imposed load</div>
                <div className="stat-value" style={{ fontSize: 40, lineHeight: '46px' }}>{result.floorWeight.imposedKgPerM2} <span style={{ fontSize: 16 }}>kg/m²</span></div>
                <div className="stat-delta">Floor rated for {result.floorWeight.ratingKgPerM2} kg/m²</div>
              </div>
              <span className={'badge ' + (result.floorWeight.valid ? 'badge-installed' : 'badge-error')}>
                {result.floorWeight.valid ? 'WITHIN RATING' : 'EXCEEDS RATING'}
              </span>
            </div>
          </Card>

          <Card title="Rack layout">
            <Table
              columns={[
                { key: 'row', label: 'Row' },
                { key: 'col', label: 'Position' },
                { key: 'modules', label: 'Modules', align: 'right' },
              ]}
              rows={result.layout.map((c, i) => ({ id: i, ...c }))}
              empty="Nothing to lay out"
            />
          </Card>
        </>
      )}
    </>
  )
}
