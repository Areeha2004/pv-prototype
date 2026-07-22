// AI-EDITABLE — mock database records. Plain in-memory data; safe to change
// values. Domain: Proper Voltage — data-center power systems sales & proposals.
// NOTE: prototype mock data only — not production.

export const stats = {
  pipelineValue: 4820000,
  pipelineDelta: '+8.2% vs last quarter',
  activeProposals: 17,
  proposalsDelta: '+3 this month',
  totalCapacityMw: 62.5,
  capacityDelta: 'across 17 sites',
  winRate: 41,
  winRateDelta: '+4 pts vs last quarter',
}

// Data-center power projects (each a proposal opportunity).
export const projects = [
  { id: 1, client: 'Aureon Cloud', site: 'Reno DC-2', capacityKw: 4800, voltage: 480, status: 'Proposal', value: 612000 },
  { id: 2, client: 'Northgate Hosting', site: 'Dallas East', capacityKw: 2400, voltage: 400, status: 'Won', value: 318000 },
  { id: 3, client: 'Helix Compute', site: 'Ashburn 7', capacityKw: 9600, voltage: 480, status: 'In review', value: 1240000 },
  { id: 4, client: 'Beacon Systems', site: 'Phoenix West', capacityKw: 1600, voltage: 400, status: 'Design', value: 214000 },
  { id: 5, client: 'Orbital Data', site: 'Quincy 3', capacityKw: 6000, voltage: 480, status: 'Proposal', value: 795000 },
  { id: 6, client: 'Vertex AI Labs', site: 'Austin Node', capacityKw: 12000, voltage: 480, status: 'In review', value: 1560000 },
  { id: 7, client: 'Clearwater Colo', site: 'Tampa 1', capacityKw: 800, voltage: 208, status: 'Lost', value: 96000 },
  { id: 8, client: 'Summit Networks', site: 'Denver Peak', capacityKw: 3200, voltage: 400, status: 'Won', value: 402000 },
]

// Recent proposal documents sent to clients.
export const proposals = [
  { id: 'PRO-2041', client: 'Helix Compute', date: '2026-07-02', amount: 1240000, status: 'In review' },
  { id: 'PRO-2042', client: 'Aureon Cloud', date: '2026-07-03', amount: 612000, status: 'Sent' },
  { id: 'PRO-2043', client: 'Northgate Hosting', date: '2026-06-28', amount: 318000, status: 'Won' },
  { id: 'PRO-2044', client: 'Orbital Data', date: '2026-07-05', amount: 795000, status: 'Sent' },
  { id: 'PRO-2045', client: 'Vertex AI Labs', date: '2026-07-06', amount: 1560000, status: 'In review' },
  { id: 'PRO-2046', client: 'Summit Networks', date: '2026-06-20', amount: 402000, status: 'Won' },
  { id: 'PRO-2047', client: 'Clearwater Colo', date: '2026-06-15', amount: 96000, status: 'Lost' },
]

// Power system catalog — the "voltage records" the sizing calculator uses.
// costPerKw and efficiency drive the estimate; do not redesign the shape.
export const powerSystems = [
  { id: 'ups-modular-480', label: 'Modular UPS — 480V', voltage: 480, efficiency: 97, unitCapacityKw: 750, costPerKw: 300 },
  { id: 'ups-modular-400', label: 'Modular UPS — 400V', voltage: 400, efficiency: 96, unitCapacityKw: 500, costPerKw: 320 },
  { id: 'ups-mono-480', label: 'Monolithic UPS — 480V', voltage: 480, efficiency: 95, unitCapacityKw: 1200, costPerKw: 265 },
  { id: 'busway-400', label: 'Busway distribution — 400V', voltage: 400, efficiency: 99, unitCapacityKw: 630, costPerKw: 180 },
  { id: 'pdu-208', label: 'Rack PDU bank — 208V', voltage: 208, efficiency: 98, unitCapacityKw: 120, costPerKw: 210 },
]

// Redundancy options — validation limits for the sizing calculator.
export const redundancyModes = [
  { id: 'N', label: 'N (no redundancy)', factor: 1 },
  { id: 'N+1', label: 'N+1', factor: 1.34 },
  { id: '2N', label: '2N (full redundancy)', factor: 2 },
]

// ---------------------------------------------------------------------------
// BATTERY TELEMETRY — prototype states for the telemetry screens.
// The four states the prototype must be able to show: all-good, charging,
// error, no-event. Dummy data only; not real device telemetry.
// ---------------------------------------------------------------------------

export const batteryStates = [
  { id: 'all-good', label: 'All good', tone: 'ok' },
  { id: 'charging', label: 'Charging', tone: 'info' },
  { id: 'error', label: 'Error', tone: 'bad' },
  { id: 'no-event', label: 'No event', tone: 'idle' },
]

// One record per battery cabinet on a site.
export const batteryUnits = [
  { id: 'BAT-01', site: 'Reno DC-2', model: 'PV LiFePO4 400', state: 'All good', soc: 98, voltage: 52.4, currentA: -2.1, tempC: 24, runtimeMin: 186, cycles: 412, lastEvent: '—', updated: '2026-07-22T09:41:00Z' },
  { id: 'BAT-02', site: 'Dallas East', model: 'PV LiFePO4 200', state: 'Charging', soc: 64, voltage: 54.9, currentA: 38.6, tempC: 29, runtimeMin: 112, cycles: 288, lastEvent: 'Charge started 12:04', updated: '2026-07-22T12:06:00Z' },
  { id: 'BAT-03', site: 'Ashburn 7', model: 'PV LiFePO4 400', state: 'Error', soc: 12, voltage: 46.1, currentA: 0, tempC: 41, runtimeMin: 8, cycles: 1290, lastEvent: 'Cell imbalance 09:41', updated: '2026-07-22T09:41:00Z' },
  { id: 'BAT-04', site: 'Phoenix West', model: 'PV LiFePO4 100', state: 'No event', soc: 100, voltage: 53.1, currentA: 0, tempC: 22, runtimeMin: 240, cycles: 96, lastEvent: '—', updated: '2026-07-21T23:10:00Z' },
  { id: 'BAT-05', site: 'Quincy 3', model: 'PV LiFePO4 400', state: 'Charging', soc: 41, voltage: 53.8, currentA: 44.2, tempC: 31, runtimeMin: 74, cycles: 655, lastEvent: 'Grid restored 11:58', updated: '2026-07-22T12:02:00Z' },
  { id: 'BAT-06', site: 'Austin Node', model: 'PV LiFePO4 800', state: 'All good', soc: 92, voltage: 52.9, currentA: -1.4, tempC: 26, runtimeMin: 305, cycles: 210, lastEvent: '—', updated: '2026-07-22T11:30:00Z' },
  { id: 'BAT-07', site: 'Denver Peak', model: 'PV LiFePO4 200', state: 'Error', soc: 0, voltage: 0, currentA: 0, tempC: 19, runtimeMin: 0, cycles: 1502, lastEvent: 'Comms lost 04:12', updated: '2026-07-22T04:12:00Z' },
]

// Recent state-of-charge history per unit (hourly), for trend charts.
export const batteryHistory = {
  'BAT-01': [{ t: '06:00', soc: 99 }, { t: '07:00', soc: 99 }, { t: '08:00', soc: 98 }, { t: '09:00', soc: 98 }, { t: '10:00', soc: 98 }, { t: '11:00', soc: 98 }, { t: '12:00', soc: 98 }],
  'BAT-02': [{ t: '06:00', soc: 88 }, { t: '07:00', soc: 71 }, { t: '08:00', soc: 55 }, { t: '09:00', soc: 42 }, { t: '10:00', soc: 48 }, { t: '11:00', soc: 56 }, { t: '12:00', soc: 64 }],
  'BAT-03': [{ t: '06:00', soc: 74 }, { t: '07:00', soc: 58 }, { t: '08:00', soc: 39 }, { t: '09:00', soc: 21 }, { t: '10:00', soc: 14 }, { t: '11:00', soc: 12 }, { t: '12:00', soc: 12 }],
  'BAT-04': [{ t: '06:00', soc: 100 }, { t: '07:00', soc: 100 }, { t: '08:00', soc: 100 }, { t: '09:00', soc: 100 }, { t: '10:00', soc: 100 }, { t: '11:00', soc: 100 }, { t: '12:00', soc: 100 }],
  'BAT-05': [{ t: '06:00', soc: 12 }, { t: '07:00', soc: 15 }, { t: '08:00', soc: 19 }, { t: '09:00', soc: 26 }, { t: '10:00', soc: 31 }, { t: '11:00', soc: 36 }, { t: '12:00', soc: 41 }],
  'BAT-06': [{ t: '06:00', soc: 95 }, { t: '07:00', soc: 94 }, { t: '08:00', soc: 94 }, { t: '09:00', soc: 93 }, { t: '10:00', soc: 93 }, { t: '11:00', soc: 92 }, { t: '12:00', soc: 92 }],
  'BAT-07': [{ t: '06:00', soc: 33 }, { t: '07:00', soc: 21 }, { t: '08:00', soc: 9 }, { t: '09:00', soc: 0 }, { t: '10:00', soc: 0 }, { t: '11:00', soc: 0 }, { t: '12:00', soc: 0 }],
}

// Event log across the fleet.
export const batteryEvents = [
  { id: 'EV-9001', unit: 'BAT-03', site: 'Ashburn 7', severity: 'Error', message: 'Cell imbalance detected on string 2', at: '2026-07-22T09:41:00Z' },
  { id: 'EV-9002', unit: 'BAT-07', site: 'Denver Peak', severity: 'Error', message: 'Communications lost with BMS', at: '2026-07-22T04:12:00Z' },
  { id: 'EV-9003', unit: 'BAT-05', site: 'Quincy 3', severity: 'Info', message: 'Grid restored — recharging', at: '2026-07-22T11:58:00Z' },
  { id: 'EV-9004', unit: 'BAT-02', site: 'Dallas East', severity: 'Info', message: 'Charge cycle started', at: '2026-07-22T12:04:00Z' },
  { id: 'EV-9005', unit: 'BAT-03', site: 'Ashburn 7', severity: 'Warning', message: 'Temperature above 40°C', at: '2026-07-22T09:38:00Z' },
]
