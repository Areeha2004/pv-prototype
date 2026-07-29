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
  siteStatusOrder, siteStatusPresets, siteLive, siteReports,
  siteReportsAll, supportTickets, serviceBookings,
} from './data.js'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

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

  // ---- site status (BlueSky Hospital energy overview) — DATA-DRIVEN ----
  // getSiteStatus returns the CURRENT state (the live row + its preset). One
  // screen, not three: everything below is derived from the live status.
  async getSiteStatus() {
    await delay()
    const p = siteStatusPresets[siteLive.status] || siteStatusPresets.normal
    return {
      name: siteLive.name,
      status: siteLive.status,
      order: [...siteStatusOrder],
      updatedAt: siteLive.updatedAt,
      headline: p.headline, tone: p.tone, capacity: p.capacity,
      weather: { ...p.weather }, grid: { ...p.grid }, modules: { ...p.modules }, store: { ...p.store },
      rack: { name: siteLive.rackName, batteries: p.batteries.map((b) => ({ ...b })) },
      reports: siteReports.map((r) => ({ ...r })),
    }
  },

  // setSiteStatus WRITES to the backend row → the whole screen re-renders from
  // data, the change persists, and a report is logged (so it's visibly a
  // round-trip, not a local UI toggle). This is where a control changes data.
  async setSiteStatus(status) {
    await delay(260)
    if (siteStatusPresets[status]) {
      siteLive.status = status
      siteLive.updatedAt = new Date().toISOString()
      const label = { normal: 'Back to normal', outage: 'Outage detected', charging: 'Charging started' }[status]
      const tag = status === 'outage' ? 'OUTAGE REPORT' : 'DAILY REPORT'
      const tone = { normal: 'primary', outage: 'danger', charging: 'neutral' }[status]
      siteReports.unshift({ id: 'r' + Date.now(), label, tag, tone, date: 'now' })
      if (siteReports.length > 4) siteReports.length = 4
    }
    return this.getSiteStatus()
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
