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
  stats, projects, projectStatuses, documents,
  voltageProfiles, roomPresets, sizingSpec,
  batteryUnits, batteryHistory, batteryEvents, batteryStates,
  siteLive, siteReports,
  siteReportsAll, supportTickets, serviceBookings,
} from './data.js'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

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

  // ---- site status (BlueSky Hospital) — DERIVED from live battery telemetry ----
  async getSiteStatus() {
    await delay()
    return siteView()
  },

  // Flip the ROOT cause (grid on/off). Batteries then discharge/recharge via
  // stepSim; the status, bar, stats and alerts all follow from the data.
  async setGrid(on) {
    await delay(160)
    siteLive.grid = on ? 'on' : 'off'
    siteLive.updatedAt = new Date().toISOString()
    logReport(on ? 'Grid restored' : 'Grid lost', on ? 'DAILY REPORT' : 'OUTAGE REPORT', on ? 'primary' : 'danger')
    return siteView()
  },

  // Advance the simulation one tick — discharge on outage, recharge on grid.
  // The screen calls this on an interval while the view reports `settling`.
  async stepSim() {
    const b = siteLive.batteries
    for (const x of b) {
      x.soc = siteLive.grid === 'off'
        ? Math.max(0, x.soc - (3 + Math.random() * 4))
        : Math.min(100, x.soc + (4 + Math.random() * 4))
    }
    siteLive.updatedAt = new Date().toISOString()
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
