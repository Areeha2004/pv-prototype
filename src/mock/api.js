// AI-EDITABLE — mock API service. Simulates a backend with latency.
// All functions are async and return copies, like a real HTTP client would.
//
//   api.getStats()            -> { pipelineValue, activeProposals, totalCapacityMw, winRate, ...deltas }
//   api.getProjects()         -> [{ id, client, site, capacityKw, voltage, status, value }]
//   api.addProject(project)   -> created project (id assigned)
//   api.getProposals()        -> [{ id, client, date, amount, status }]
//   api.getPowerSystems()     -> [{ id, label, voltage, efficiency, unitCapacityKw, costPerKw }]
//   api.getRedundancyModes()  -> [{ id, label, factor }]
//   Battery telemetry (prototype states: all-good / charging / error / no-event):
//   api.getBatteryUnits(state?) -> [{ id, site, model, state, soc, voltage, currentA, tempC, runtimeMin, cycles, lastEvent, updated }]
//   api.getBatteryUnit(id)      -> one unit (or null)
//   api.getBatteryHistory(id)   -> [{ t, soc }]
//   api.getBatteryEvents(unit?) -> [{ id, unit, site, severity, message, at }]
//   api.getBatteryStates()      -> [{ id, label, tone }]
//   api.getBatterySummary()     -> { total, allGood, charging, error, noEvent, avgSoc }

import { stats, projects, proposals, powerSystems, redundancyModes, batteryUnits, batteryHistory, batteryEvents, batteryStates } from './data.js'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export const api = {
  async getStats() {
    await delay()
    return { ...stats }
  },

  async getProjects() {
    await delay()
    return projects.map((p) => ({ ...p }))
  },

  async addProject(project) {
    await delay(200)
    const created = {
      id: Math.max(0, ...projects.map((p) => p.id)) + 1,
      status: 'Proposal',
      value: 0,
      ...project,
    }
    projects.unshift(created)
    return { ...created }
  },

  async getProposals() {
    await delay()
    return proposals.map((p) => ({ ...p }))
  },

  async getPowerSystems() {
    await delay(150)
    return powerSystems.map((p) => ({ ...p }))
  },

  async getRedundancyModes() {
    await delay(120)
    return redundancyModes.map((r) => ({ ...r }))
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
}
