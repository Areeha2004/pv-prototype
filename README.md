# PV Prototype Base

The **prototype codebase** for Proper Voltage that [Prototype Studio](https://github.com/Areeha2004/prototype-studio) edits.

This is the "prototype environment" the team stands up manually per engagement: a real
front-end on our stack and design system, running on **prototype/mock data only**. It exists
so designers and clients can express intent and see it rendered live — and so an engineer can
pick the code up as a head start.

> **This is not production.** It has no back end, no real telemetry, and no production database.
> Nothing here should be deployed to a client's production environment.

## What's in here

```
src/
  App.jsx          page wiring (nav + which page renders)
  components/      shared UI: Layout, Card/StatCard, Table, Button, Input, Select, Modal, Form
  pages/           Dashboard (overview), Telemetry (battery), Calculator (power sizing)
  mock/            data.js (records) + api.js (async service with latency)
  styles/theme.css design tokens + component styles
```

## Design system

Tokens are taken from the **PV_MVP_forDEV Figma StyleGuide** — the source of truth for the brand:

- **Voltage Purple** `#6C4FFF` (primary), Green `#00A653`, Orange `#FF4100`, Yellow `#FFBF10`,
  Blue `#00A3E4`, Gray `#E9E8E4`, plus the light/dark variants (Lt/Dk Purple, Green, Blue…).
- Type scale: **PV Onsite** / **PV Onsite Mono** — 94/109, 64/74, 40/46, 20/23, 16/19, 14/16, 12/14.
  The licensed font files aren't committed; the stack falls back to Manrope/Inter until they are.
- Cards use a 16px radius; the authenticated dashboard sits on black.

## Mock data

`src/mock/data.js` holds prototype records only — projects, proposals, power systems, and battery
telemetry with the four prototype states: **All good · Charging · Error · No event**.
`src/mock/api.js` wraps them in an async service so screens behave like they're talking to a backend.

Change the values freely. Keep the shapes stable — generated screens bind to them.

## AI-editable boundary

Prototype Studio may only modify:

```
src/pages/  src/components/  src/styles/  src/mock/  src/App.jsx
```

Everything else (`src/main.jsx`, `index.html`, build config) is protected and enforced server-side.

## Running it standalone

```bash
npm install
npm run dev
```

Prototype Studio compiles this with esbuild at runtime, so you don't need to run it yourself —
this is only for inspecting the code directly.
