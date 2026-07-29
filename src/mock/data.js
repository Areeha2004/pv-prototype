// AI-EDITABLE — mock database records. Plain in-memory data; safe to change
// values. Domain: Proper Voltage — data-center UPS sales, sizing & proposals.
//
// Field shapes mirror the real app's contracts (@pv/shared) so screens built
// here map cleanly onto production types:
//   project  -> ProjectCardVM  { id, name, address, contactPerson, modules, date, status }
//   sizing   -> SizingInput/SizingOutput (loadKw, runtimeMinutes, voltageProfile, room…)
//   document -> GeneratedDocument { type, format, … }
// Battery telemetry is prototype-only (no production contract yet).
//
// NOTE: prototype mock data only — not production, not real device telemetry.

// Sales pipeline stages, matching the real ProjectStatus union.
export const projectStatuses = ['QUOTE SENT', 'PO RECEIVED', 'PROCESSING', 'SHIPPED', 'INSTALLED']

export const stats = {
  pipelineValue: 4820000,
  pipelineDelta: '+8.2% vs last quarter',
  activeProjects: 17,
  projectsDelta: '+3 this month',
  totalCapacityMw: 62.5,
  capacityDelta: 'across 17 sites',
  winRate: 41,
  winRateDelta: '+4 pts vs last quarter',
}

// Projects — shape matches ProjectCardVM in the real web app.
export const projects = [
  { id: 'PRJ-1041', name: 'Big Data Center', address: 'Happy Street 8, NY', contactPerson: 'Sarah Adams', modules: 6, date: '14th April', status: 'QUOTE SENT' },
  { id: 'PRJ-1042', name: 'Aureon Cloud DC-2', address: '1200 Sierra Way, Reno NV', contactPerson: 'Jordan Ellery', modules: 12, date: '2nd May', status: 'PO RECEIVED' },
  { id: 'PRJ-1043', name: 'Northgate Hosting', address: '44 Commerce Dr, Dallas TX', contactPerson: 'Priya Nair', modules: 4, date: '9th May', status: 'PROCESSING' },
  { id: 'PRJ-1044', name: 'Helix Compute Ashburn', address: '7 Beaumont Ave, Ashburn VA', contactPerson: 'Marcus Bell', modules: 24, date: '21st May', status: 'QUOTE SENT' },
  { id: 'PRJ-1045', name: 'Beacon Systems West', address: '910 Palo Verde, Phoenix AZ', contactPerson: 'Sofia Marchetti', modules: 4, date: '3rd June', status: 'SHIPPED' },
  { id: 'PRJ-1046', name: 'Orbital Data Quincy', address: '18 River Rd, Quincy WA', contactPerson: 'David Okafor', modules: 14, date: '11th June', status: 'PROCESSING' },
  { id: 'PRJ-1047', name: 'Vertex AI Labs', address: '500 Congress Ave, Austin TX', contactPerson: 'Amelia Chen', modules: 30, date: '19th June', status: 'INSTALLED' },
  { id: 'PRJ-1048', name: 'Summit Networks', address: '77 Peak Blvd, Denver CO', contactPerson: 'Liam Novak', modules: 8, date: '28th June', status: 'INSTALLED' },
]

// Generated documents — GeneratedDocument.type / .format in the real contract.
export const documentTypes = ['PROPOSAL_QUOTE', 'TECHNICAL_DATA_SHEET', 'WARRANTY_TERMS']
export const documents = [
  { id: 'DOC-5001', projectId: 'PRJ-1041', name: 'Proposal quote — Big Data Center', type: 'PROPOSAL_QUOTE', format: 'PDF', createdAt: '2026-07-02T10:15:00Z' },
  { id: 'DOC-5002', projectId: 'PRJ-1042', name: 'Technical data sheet — Aureon DC-2', type: 'TECHNICAL_DATA_SHEET', format: 'PDF', createdAt: '2026-07-04T14:02:00Z' },
  { id: 'DOC-5003', projectId: 'PRJ-1044', name: 'Proposal quote — Helix Ashburn', type: 'PROPOSAL_QUOTE', format: 'PDF', createdAt: '2026-07-06T09:40:00Z' },
  { id: 'DOC-5004', projectId: 'PRJ-1047', name: 'Warranty terms — Vertex AI Labs', type: 'WARRANTY_TERMS', format: 'DOC', createdAt: '2026-06-20T16:25:00Z' },
  { id: 'DOC-5005', projectId: 'PRJ-1046', name: 'Rack layout — Orbital Quincy', type: 'TECHNICAL_DATA_SHEET', format: 'CAD', createdAt: '2026-07-11T11:05:00Z' },
]

// ---------------------------------------------------------------------------
// UPS SIZING — mirrors SizingInput / SizingOutput in @pv/shared.
// ---------------------------------------------------------------------------

export const voltageProfiles = ['208V', '400V', '480V']

// Engineering constants the prototype sizing engine uses.
export const sizingSpec = {
  powerModuleKw: 50,        // rated kW per power module
  batteryModuleKwh: 5,      // usable kWh per battery module
  modulesPerRack: 6,
  moduleWeightKg: 38,
  rackWeightKg: 180,
  rackFootprintM2: 0.86,    // ~1.2m x 0.72m
}

// Saved room presets for the sizing screen.
export const roomPresets = [
  { id: 'small', label: 'Small room — 6 x 4 m', lengthM: 6, widthM: 4, floorRatingKgPerM2: 500 },
  { id: 'medium', label: 'Medium hall — 10 x 6 m', lengthM: 10, widthM: 6, floorRatingKgPerM2: 750 },
  { id: 'large', label: 'Large hall — 16 x 10 m', lengthM: 16, widthM: 10, floorRatingKgPerM2: 1000 },
]

// ---------------------------------------------------------------------------
// BATTERY TELEMETRY — prototype states for the telemetry screens.
// The four states the prototype must show: all-good, charging, error, no-event.
// Dummy data only; not real device telemetry.
// ---------------------------------------------------------------------------

export const batteryStates = [
  { id: 'all-good', label: 'All good', tone: 'ok' },
  { id: 'charging', label: 'Charging', tone: 'info' },
  { id: 'error', label: 'Error', tone: 'bad' },
  { id: 'no-event', label: 'No event', tone: 'idle' },
]

export const batteryUnits = [
  { id: 'BAT-01', site: 'Reno DC-2', model: 'PV LiFePO4 400', state: 'All good', soc: 98, voltage: 52.4, currentA: -2.1, tempC: 24, runtimeMin: 186, cycles: 412, lastEvent: '—', updated: '2026-07-22T09:41:00Z' },
  { id: 'BAT-02', site: 'Dallas East', model: 'PV LiFePO4 200', state: 'Charging', soc: 64, voltage: 54.9, currentA: 38.6, tempC: 29, runtimeMin: 112, cycles: 288, lastEvent: 'Charge started 12:04', updated: '2026-07-22T12:06:00Z' },
  { id: 'BAT-03', site: 'Ashburn 7', model: 'PV LiFePO4 400', state: 'Error', soc: 12, voltage: 46.1, currentA: 0, tempC: 41, runtimeMin: 8, cycles: 1290, lastEvent: 'Cell imbalance 09:41', updated: '2026-07-22T09:41:00Z' },
  { id: 'BAT-04', site: 'Phoenix West', model: 'PV LiFePO4 100', state: 'No event', soc: 100, voltage: 53.1, currentA: 0, tempC: 22, runtimeMin: 240, cycles: 96, lastEvent: '—', updated: '2026-07-21T23:10:00Z' },
  { id: 'BAT-05', site: 'Quincy 3', model: 'PV LiFePO4 400', state: 'Charging', soc: 41, voltage: 53.8, currentA: 44.2, tempC: 31, runtimeMin: 74, cycles: 655, lastEvent: 'Grid restored 11:58', updated: '2026-07-22T12:02:00Z' },
  { id: 'BAT-06', site: 'Austin Node', model: 'PV LiFePO4 800', state: 'All good', soc: 92, voltage: 52.9, currentA: -1.4, tempC: 26, runtimeMin: 305, cycles: 210, lastEvent: '—', updated: '2026-07-22T11:30:00Z' },
  { id: 'BAT-07', site: 'Denver Peak', model: 'PV LiFePO4 200', state: 'Error', soc: 0, voltage: 0, currentA: 0, tempC: 19, runtimeMin: 0, cycles: 1502, lastEvent: 'Comms lost 04:12', updated: '2026-07-22T04:12:00Z' },
]

export const batteryHistory = {
  'BAT-01': [{ t: '06:00', soc: 99 }, { t: '07:00', soc: 99 }, { t: '08:00', soc: 98 }, { t: '09:00', soc: 98 }, { t: '10:00', soc: 98 }, { t: '11:00', soc: 98 }, { t: '12:00', soc: 98 }],
  'BAT-02': [{ t: '06:00', soc: 88 }, { t: '07:00', soc: 71 }, { t: '08:00', soc: 55 }, { t: '09:00', soc: 42 }, { t: '10:00', soc: 48 }, { t: '11:00', soc: 56 }, { t: '12:00', soc: 64 }],
  'BAT-03': [{ t: '06:00', soc: 74 }, { t: '07:00', soc: 58 }, { t: '08:00', soc: 39 }, { t: '09:00', soc: 21 }, { t: '10:00', soc: 14 }, { t: '11:00', soc: 12 }, { t: '12:00', soc: 12 }],
  'BAT-04': [{ t: '06:00', soc: 100 }, { t: '07:00', soc: 100 }, { t: '08:00', soc: 100 }, { t: '09:00', soc: 100 }, { t: '10:00', soc: 100 }, { t: '11:00', soc: 100 }, { t: '12:00', soc: 100 }],
  'BAT-05': [{ t: '06:00', soc: 12 }, { t: '07:00', soc: 15 }, { t: '08:00', soc: 19 }, { t: '09:00', soc: 26 }, { t: '10:00', soc: 31 }, { t: '11:00', soc: 36 }, { t: '12:00', soc: 41 }],
  'BAT-06': [{ t: '06:00', soc: 95 }, { t: '07:00', soc: 94 }, { t: '08:00', soc: 94 }, { t: '09:00', soc: 93 }, { t: '10:00', soc: 93 }, { t: '11:00', soc: 92 }, { t: '12:00', soc: 92 }],
  'BAT-07': [{ t: '06:00', soc: 33 }, { t: '07:00', soc: 21 }, { t: '08:00', soc: 9 }, { t: '09:00', soc: 0 }, { t: '10:00', soc: 0 }, { t: '11:00', soc: 0 }, { t: '12:00', soc: 0 }],
}

export const batteryEvents = [
  { id: 'EV-9001', unit: 'BAT-03', site: 'Ashburn 7', severity: 'Error', message: 'Cell imbalance detected on string 2', at: '2026-07-22T09:41:00Z' },
  { id: 'EV-9002', unit: 'BAT-07', site: 'Denver Peak', severity: 'Error', message: 'Communications lost with BMS', at: '2026-07-22T04:12:00Z' },
  { id: 'EV-9003', unit: 'BAT-05', site: 'Quincy 3', severity: 'Info', message: 'Grid restored — recharging', at: '2026-07-22T11:58:00Z' },
  { id: 'EV-9004', unit: 'BAT-02', site: 'Dallas East', severity: 'Info', message: 'Charge cycle started', at: '2026-07-22T12:04:00Z' },
  { id: 'EV-9005', unit: 'BAT-03', site: 'Ashburn 7', severity: 'Warning', message: 'Temperature above 40°C', at: '2026-07-22T09:38:00Z' },
]

// ---------------------------------------------------------------------------
// SITE STATUS — BlueSky Hospital energy overview. Three states the
// client flips between: Normal / Outage / Charging. Reproduced from the
// PV_MVP_forDEV Figma frames (StyleGuide colours). Dummy data only.
// ---------------------------------------------------------------------------
export const siteStatusOrder = ['normal', 'outage', 'charging']
// Per-status VIEW of the site. The whole screen renders from exactly ONE of
// these, chosen by the live status below. Normal / Outage / Charging are DATA
// states, not separate screens — change the status and everything follows.
export const siteStatusPresets = {
  normal: {
    label: 'Normal', headline: 'Running Normally', tone: 'voltage', capacity: 100,
    weather: { value: 'Possible Outage', sub: 'Scattered thunderstorms, 55°F' },
    grid:    { value: 'On Grid', sub: 'Current Status' },
    modules: { value: '4/5', sub: 'Healthy Modules' },
    store:   { value: '218KWH', sub: 'Capacity' },
    batteries: [
      { id: 1, name: 'BATTERY 1', pct: 100, alert: false }, { id: 2, name: 'BATTERY 2', pct: 100, alert: false },
      { id: 3, name: 'BATTERY 3', pct: 100, alert: true },  { id: 4, name: 'BATTERY 4', pct: 100, alert: false },
      { id: 5, name: 'BATTERY 5', pct: 100, alert: false }, { id: 6, name: 'BATTERY 6', pct: 100, alert: false },
    ],
  },
  outage: {
    label: 'Outage', headline: 'Experiencing an Outage', tone: 'orange', capacity: 82,
    weather: { value: 'Storm Overhead', sub: 'Thunderstorms, 52°F' },
    grid:    { value: 'Off Grid', sub: 'Running on storage' },
    modules: { value: '4/5', sub: 'Healthy Modules' },
    store:   { value: '179KWH', sub: 'Capacity' },
    batteries: [
      { id: 1, name: 'BATTERY 1', pct: 88, alert: false }, { id: 2, name: 'BATTERY 2', pct: 84, alert: false },
      { id: 3, name: 'BATTERY 3', pct: 71, alert: true },  { id: 4, name: 'BATTERY 4', pct: 86, alert: false },
      { id: 5, name: 'BATTERY 5', pct: 90, alert: false }, { id: 6, name: 'BATTERY 6', pct: 83, alert: false },
    ],
  },
  charging: {
    label: 'Charging', headline: 'Charging', tone: 'yellow', capacity: 64,
    weather: { value: 'Clearing Skies', sub: 'Partly cloudy, 60°F' },
    grid:    { value: 'On Grid', sub: 'Recharging storage' },
    modules: { value: '5/5', sub: 'Healthy Modules' },
    store:   { value: '140KWH', sub: 'Capacity' },
    batteries: [
      { id: 1, name: 'BATTERY 1', pct: 62, alert: false }, { id: 2, name: 'BATTERY 2', pct: 60, alert: false },
      { id: 3, name: 'BATTERY 3', pct: 58, alert: false }, { id: 4, name: 'BATTERY 4', pct: 66, alert: false },
      { id: 5, name: 'BATTERY 5', pct: 64, alert: false }, { id: 6, name: 'BATTERY 6', pct: 61, alert: false },
    ],
  },
}

// The live site record — MUTABLE, standing in for the backend row (swap for a
// Supabase row later). Changing `status` via api.setSiteStatus drives the whole
// screen and stamps updatedAt, so the change is evidently coming from the backend.
export const siteLive = { name: 'BlueSky Hospital', rackName: 'RACK 1', status: 'normal', updatedAt: '2026-07-29T14:00:00Z' }

export const siteReports = [
  { id: 'r1', label: 'Running normally',   tag: 'DAILY REPORT',   tone: 'neutral', date: '15 APR' },
  { id: 'r2', label: 'Outage at 3:04 PM',  tag: 'OUTAGE REPORT',  tone: 'danger',  date: '14 APR' },
  { id: 'r3', label: 'Running normally',   tag: 'DAILY REPORT',   tone: 'primary', date: '13 APR' },
]
// Full reports list behind "SEE ALL REPORTS".
export const siteReportsAll = [
  ...siteReports,
  { id: 'r4', label: 'Grid restored',          tag: 'DAILY REPORT',   tone: 'primary', date: '12 APR' },
  { id: 'r5', label: 'Scheduled maintenance',  tag: 'SERVICE REPORT', tone: 'neutral', date: '10 APR' },
  { id: 'r6', label: 'Running normally',        tag: 'DAILY REPORT',   tone: 'neutral', date: '09 APR' },
]
// Prototype write-stores for the screen's actions (a real backend would persist these).
export const supportTickets = []
export const serviceBookings = []
