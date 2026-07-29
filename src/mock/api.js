// AI-EDITABLE — mock API service. Simulates a backend with latency.
// All functions are async and return copies, like a real HTTP client would.
// Shapes mirror the real app's contracts so screens port cleanly.
//
//   api.getStats()                 -> { pipelineValue, activeProjects, totalCapacityMw, winRate, ...deltas }
//   api.getProjects(status?)       -> [{ id, name, address, contactPerson, modules, date, status }]
//   api.addProject(project)        -> created project
//   api.getProjectStatuses()       -> ['QUOTE SENT', 'PO RECEIVED', ...]
//   api.getDocuments(projectId?)   -> [{ id, projectId, name, type, format, createdAt }]
//
//   UPS sizing (SizingInput -> SizingOutput):
//   api.getVoltageProfiles()       -> ['208V','400V','480V']
//   api.getRoomPresets()           -> [{ id, label, lengthM, widthM, floorRatingKgPerM2 }]
//   api.computeSizing(input)       -> { rackCount, moduleCount, totalWeightKg, padCoverageM2, layout, floorWeight }
//
//   Battery telemetry (prototype states: all-good / charging / error / no-event):
//   api.getBatteryUnits(state?) · getBatteryUnit(id) · getBatteryHistory(id)
//   api.getBatteryEvents(unit?) · getBatteryStates() · getBatterySummary()

import {
  stats, projects, projectStatuses, documents, companies,
  voltageProfiles, roomPresets, sizingSpec,
  batteryUnits, batteryHistory, batteryEvents, batteryStates,
  siteLive, siteReports,
  siteReportsAll, supportTickets, serviceBookings,
} from './data.js'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

// ---- Supabase (project prototype DB) ---------------------------------------
// The Site Status row lives in Supabase; the screen reads it and writes back.
// Publishable (anon) key — safe on the client, guarded by row-level security.
const SB_URL = 'https://aanquuskvjzlcuioqqkb.supabase.co'
const SB_KEY = 'sb_publishable_EkIB3adm7QDqSlq1QLLx_Q_wb1lMKBw'
const SB_ROW = SB_URL + '/rest/v1/site_status?id=eq.bluesky'
const SB_HEADERS = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }
async function sbRead() {
  try {
    const r = await fetch(SB_ROW + '&select=*', { headers: SB_HEADERS })
    if (!r.ok) return null
    const rows = await r.json()
    return Array.isArray(rows) && rows[0] ? rows[0] : null
  } catch { return null }
}
// Fire-and-forget write — never blocks the render/animation.
function sbWrite(patch) {
  try { fetch(SB_ROW, { method: 'PATCH', headers: { ...SB_HEADERS, Prefer: 'return=minimal' }, body: JSON.stringify(patch) }) } catch {}
}

// ---- Site status simulation ------------------------------------------------
// The whole Site Status screen is DERIVED from raw battery soc + the grid flag.
// Cut the grid → batteries discharge → status/bar/alerts follow from the data.
const ALERT_SOC = 75
function siteView() {
  const b = siteLive.batteries
  const capacity = Math.round(b.reduce((a, x) => a + x.soc, 0) / (b.length || 1))
  const full = b.every((x) => x.soc >= 100)
  const status = siteLive.grid === 'off' ? 'outage' : (full ? 'normal' : 'charging')
  const meta = {
    normal:   { headline: 'Running Normally',       tone: 'voltage' },
    outage:   { headline: 'Experiencing an Outage', tone: 'orange' },
    charging: { headline: 'Charging',               tone: 'yellow' },
  }[status]
  const healthy = b.filter((x) => x.soc > 0).length
  return {
    name: siteLive.name,
    status, headline: meta.headline, tone: meta.tone, capacity,
    updatedAt: siteLive.updatedAt,
    grid: {
      value: siteLive.grid === 'on' ? 'On Grid' : 'Off Grid',
      sub: siteLive.grid === 'off' ? 'Running on storage' : (full ? 'Current Status' : 'Recharging storage'),
    },
    weather: siteLive.grid === 'off'
      ? { value: 'Storm Overhead', sub: 'Thunderstorms, 52°F' }
      : { value: 'Possible Outage', sub: 'Scattered thunderstorms, 55°F' },
    modules: { value: healthy + '/' + b.length, sub: 'Healthy Modules' },
    store: { value: Math.round(capacity * 2.18) + 'KWH', sub: 'Capacity' },
    rack: {
      name: siteLive.rackName,
      batteries: b.map((x) => ({ id: x.id, name: x.name, pct: Math.round(x.soc), alert: x.soc < ALERT_SOC && x.soc > 0 })),
    },
    reports: siteReports.map((r) => ({ ...r })),
    settling: siteLive.grid === 'off' ? b.some((x) => x.soc > 0) : !full, // sim still moving?
  }
}
function logReport(label, tag, tone) {
  siteReports.unshift({ id: 'r' + Date.now(), label, tag, tone, date: 'now' })
  if (siteReports.length > 5) siteReports.length = 5
}

// Prototype sizing engine. Mirrors the SizingOutput contract; the real
// implementation lives in the production API.
function sizing({ loadKw, runtimeMinutes, voltageProfile, room }) {
  const spec = sizingSpec
  const powerModules = Math.ceil((Number(loadKw) || 0) / spec.powerModuleKw)
  const energyKwh = ((Number(loadKw) || 0) * (Number(runtimeMinutes) || 0)) / 60
  const batteryModules = Math.ceil(energyKwh / spec.batteryModuleKwh)
  const moduleCount = powerModules + batteryModules
  const rackCount = Math.max(1, Math.ceil(moduleCount / spec.modulesPerRack))
  const totalWeightKg = moduleCount * spec.moduleWeightKg + rackCount * spec.rackWeightKg
  const padCoverageM2 = Number((rackCount * spec.rackFootprintM2).toFixed(2))

  // rack layout grid for the output screen visualisation
  const perRow = Math.min(rackCount, 6)
  const layout = []
  let left = moduleCount
  for (let i = 0; i < rackCount; i++) {
    const modules = Math.min(spec.modulesPerRack, left)
    left -= modules
    layout.push({ row: Math.floor(i / perRow), col: i % perRow, modules })
  }

  const imposedKgPerM2 = padCoverageM2 ? Number((totalWeightKg / padCoverageM2).toFixed(1)) : 0
  const ratingKgPerM2 = Number(room?.floorRatingKgPerM2) || 0
  return {
    rackCount,
    moduleCount,
    powerModules,
    batteryModules,
    totalWeightKg: Math.round(totalWeightKg),
    padCoverageM2,
    voltageProfile,
    layout,
    floorWeight: { imposedKgPerM2, ratingKgPerM2, valid: ratingKgPerM2 > 0 && imposedKgPerM2 <= ratingKgPerM2 },
  }
}

// Discharge power (kW) at minute t for one UPS. BOL holds at maxKw then decays;
// EOL (aged battery) starts declining earlier. Shared by single + aggregate so
// the chart and tiles always agree. Returns 0 past end-of-life.
function dischargePoint(t, maxKw, rt, tMax) {
  const bol = t < rt ? maxKw : maxKw * Math.max(0, 1 - Math.pow((t - rt) / (tMax - rt + 0.001), 1.6))
  const eolStart = rt * 0.7
  const eol = t < eolStart ? maxKw : maxKw * Math.max(0, 1 - Math.pow((t - eolStart) / (rt * 0.9 + 0.001), 1.5))
  return { bol: Math.max(0, bol), eol: Math.max(0, eol) }
}

// Richer UPS sizing "profile" for one UPS — computed output tiles + a battery
// discharge curve. Every input that matters is reflected: kVA converts to kW,
// useMinRacks trims the spare pack, voltage sets the DC output. Prototype maths
// that changes plausibly with the inputs, so the screen feels genuinely functional.
function sizingProfile({ loadKw = 500, unit = 'kW', runtimeMinutes = 15, voltageProfile = '480V', useMinRacks = false } = {}) {
  // kVA → kW at 0.9 power factor so the Type radio actually changes the answer.
  const load = Math.round((Number(loadKw) || 0) * (unit === 'kVA' ? 0.9 : 1))
  const rt = Number(runtimeMinutes) || 0
  const base = sizing({ loadKw: load, runtimeMinutes: rt, voltageProfile, room: {} })
  const minPacks = Math.max(1, base.rackCount)
  const packsN = useMinRacks ? minPacks : minPacks + 1 // spare pack unless min-racks
  const weightPerPack = base.rackCount > 0 ? base.totalWeightKg / base.rackCount : base.totalWeightKg
  const systemEnergy = Math.round((load * rt / 60) * 1.75 * 10) / 10
  const profileEnergy = Math.round((load * rt / 60) * 0.14 * 10) / 10
  const peakPower = Math.round(load * 0.114)
  const profileDuration = Math.round(rt * 16.3)
  const reserveEol = Math.round(rt * 0.8)
  const reserveBol = Math.round(rt * 2.9)
  const weightLbs = Math.round(weightPerPack * packsN * 2.2046) // scales with packs
  const peakCurrent = Math.round(load * 0.148)
  const output = /480/.test(voltageProfile) ? 125 : /400/.test(voltageProfile) ? 104 : 54
  const maxKw = Math.round(load * 0.8)
  const tMax = Math.max(30, Math.round(rt * 2.2))
  const step = Math.max(1, Math.round(tMax / 26))
  const curve = []
  for (let t = 0; t <= tMax; t += step) {
    const p = dischargePoint(t, maxKw, rt, tMax)
    curve.push({ t, bol: Math.round(p.bol), eol: Math.round(p.eol) })
  }
  return { systemEnergy, profileEnergy, peakPower, profileDuration, reserveEol, reserveBol, weightLbs, peakCurrent, output, packs: packsN, maxKw, targetRuntime: rt, tMax, curve }
}

// Aggregate several UPS units into one profile: tiles sum (or take the limiting
// value), and the chart curve is the summed load on a single shared time axis.
function sizingAggregate(units) {
  const list = (units && units.length ? units : [{}]).map(sizingProfile)
  const sum = (k) => list.reduce((a, u) => a + u[k], 0)
  const tMax = Math.max(...list.map((u) => u.tMax))
  const target = Math.min(...list.map((u) => u.targetRuntime))
  const maxKw = sum('maxKw')
  const step = Math.max(1, Math.round(tMax / 26))
  const curve = []
  for (let t = 0; t <= tMax; t += step) {
    let bol = 0, eol = 0
    for (const u of list) { const p = dischargePoint(t, u.maxKw, u.targetRuntime, u.tMax); bol += p.bol; eol += p.eol }
    curve.push({ t, bol: Math.round(bol), eol: Math.round(eol) })
  }
  return {
    systemEnergy: Math.round(sum('systemEnergy') * 10) / 10,
    profileEnergy: Math.round(sum('profileEnergy') * 10) / 10,
    peakPower: sum('peakPower'),
    profileDuration: Math.min(...list.map((u) => u.profileDuration)),
    reserveEol: Math.min(...list.map((u) => u.reserveEol)),
    reserveBol: Math.min(...list.map((u) => u.reserveBol)),
    weightLbs: sum('weightLbs'),
    peakCurrent: sum('peakCurrent'),
    output: list[0].output,
    packs: sum('packs'),
    maxKw, targetRuntime: target, tMax, curve,
    units: list,
  }
}

export const api = {
  async getStats() {
    await delay()
    return { ...stats }
  },

  async getProjects(status) {
    await delay()
    const list = projects.map((p) => ({ ...p }))
    return status ? list.filter((p) => p.status === status) : list
  },

  async addProject(project) {
    await delay(200)
    const created = {
      id: 'PRJ-' + (1048 + projects.length + 1),
      status: 'QUOTE SENT',
      modules: 0,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }),
      ...project,
    }
    projects.unshift(created)
    return { ...created }
  },

  async getProjectStatuses() {
    await delay(100)
    return [...projectStatuses]
  },

  // ---- companies (tenants) + locations + users ----
  async getCompanies() {
    await delay()
    return companies.map((c) => ({ ...c }))
  },
  async getCompany(id) {
    await delay(180)
    const c = companies.find((x) => x.id === id) || companies[0]
    return c ? JSON.parse(JSON.stringify(c)) : null
  },
  async addLocation(companyId, address) {
    await delay(180)
    const c = companies.find((x) => x.id === companyId)
    if (!c) return null
    const loc = { id: 'L' + Date.now(), name: 'Location ' + (c.locations.length + 1), address: address || 'New address' }
    c.locations.push(loc)
    return { ...loc }
  },

  async getDocuments(projectId) {
    await delay()
    const list = documents.map((d) => ({ ...d }))
    return projectId ? list.filter((d) => d.projectId === projectId) : list
  },

  // ---- UPS sizing ----
  async getVoltageProfiles() {
    await delay(100)
    return [...voltageProfiles]
  },

  async getRoomPresets() {
    await delay(120)
    return roomPresets.map((r) => ({ ...r }))
  },

  async computeSizing(input) {
    await delay(220)
    return sizing(input)
  },

  // Options + rich profile for the UPS Sizing screen.
  async getSizingOptions() {
    await delay(100)
    return {
      voltageProfiles: ['High Voltage (480V) - 6S', 'Medium Voltage (400V) - 5S', 'Low Voltage (208V) - 3S'],
      upsTypes: ['Eaton 93PM', 'Eaton 93E', 'Vertiv EXL S1', 'Schneider Galaxy VL'],
    }
  },
  async computeSizingProfile(input) {
    await delay(200)
    return sizingProfile(input)
  },
  // Aggregate a list of UPS configs into one combined profile (tiles + chart).
  async computeSizingAggregate(units) {
    await delay(200)
    return sizingAggregate(units)
  },

  // ---- battery telemetry ----
  async getBatteryUnits(state) {
    await delay()
    const list = batteryUnits.map((u) => ({ ...u }))
    return state ? list.filter((u) => u.state === state) : list
  },

  async getBatteryUnit(id) {
    await delay(180)
    const u = batteryUnits.find((x) => x.id === id)
    return u ? { ...u } : null
  },

  async getBatteryHistory(id) {
    await delay(180)
    return (batteryHistory[id] || []).map((p) => ({ ...p }))
  },

  async getBatteryEvents(unit) {
    await delay(200)
    const list = batteryEvents.map((e) => ({ ...e }))
    return unit ? list.filter((e) => e.unit === unit) : list
  },

  async getBatteryStates() {
    await delay(100)
    return batteryStates.map((s) => ({ ...s }))
  },

  async getBatterySummary() {
    await delay(150)
    const by = (s) => batteryUnits.filter((u) => u.state === s).length
    const avgSoc = Math.round(batteryUnits.reduce((a, u) => a + u.soc, 0) / (batteryUnits.length || 1))
    return { total: batteryUnits.length, allGood: by('All good'), charging: by('Charging'), error: by('Error'), noEvent: by('No event'), avgSoc }
  },

  // ---- site status (BlueSky Hospital) — DERIVED from live battery telemetry,
  // stored in Supabase. getSiteStatus reads the row (hydrating the live state);
  // if Supabase is unreachable it falls back to the in-memory copy so the demo
  // never breaks.
  async getSiteStatus() {
    const row = await sbRead()
    if (row) {
      if (row.grid) siteLive.grid = row.grid
      if (Array.isArray(row.batteries) && row.batteries.length) siteLive.batteries = row.batteries.map((b) => ({ ...b }))
      if (row.updated_at) siteLive.updatedAt = row.updated_at
    }
    return siteView()
  },

  // Flip the ROOT cause (grid on/off) → persist to Supabase. Batteries then
  // discharge/recharge via stepSim; status, bar, stats and alerts all follow.
  async setGrid(on) {
    siteLive.grid = on ? 'on' : 'off'
    siteLive.updatedAt = new Date().toISOString()
    logReport(on ? 'Grid restored' : 'Grid lost', on ? 'DAILY REPORT' : 'OUTAGE REPORT', on ? 'primary' : 'danger')
    sbWrite({ grid: siteLive.grid, batteries: siteLive.batteries, updated_at: siteLive.updatedAt })
    return siteView()
  },

  // Advance the simulation one tick — discharge on outage, recharge on grid —
  // and persist the new telemetry to Supabase (fire-and-forget, non-blocking).
  async stepSim() {
    const b = siteLive.batteries
    for (const x of b) {
      x.soc = siteLive.grid === 'off'
        ? Math.max(0, x.soc - (3 + Math.random() * 4))
        : Math.min(100, x.soc + (4 + Math.random() * 4))
    }
    siteLive.updatedAt = new Date().toISOString()
    sbWrite({ batteries: b, updated_at: siteLive.updatedAt })
    return siteView()
  },

  async getSiteReports() {
    await delay()
    return siteReportsAll.map((r) => ({ ...r }))
  },

  // Contact Support — creates a support ticket (a real backend would persist it).
  async createSupportTicket({ name, message } = {}) {
    await delay(200)
    const ticket = {
      id: 'SUP-' + (1000 + supportTickets.length + 1),
      site: siteInfo.name, name: name || 'Anonymous', message: message || '',
      status: 'OPEN', createdAt: new Date().toISOString(),
    }
    supportTickets.unshift(ticket)
    return { ...ticket }
  },

  // Schedule Service — creates a service booking request.
  async scheduleService({ date, note } = {}) {
    await delay(200)
    const booking = {
      id: 'SVC-' + (2000 + serviceBookings.length + 1),
      site: siteInfo.name, date: date || 'ASAP', note: note || '',
      status: 'REQUESTED', createdAt: new Date().toISOString(),
    }
    serviceBookings.unshift(booking)
    return { ...booking }
  },
}
