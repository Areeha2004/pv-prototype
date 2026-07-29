# Project context — Proper Voltage (PV)

> Read this first. It grounds every AI edit in the real project: the domain, the
> data model, and the design system. Source of truth for the domain/contracts is
> the `Proper-Voltage-demo` codebase (`@pv/shared`). The prototype runs on mock
> data + a small Supabase table — keep the shapes true.

## What this is
A front-end prototype for **Proper Voltage (PV)** — energy / battery-storage
monitoring for critical-power sites (data centers, hospitals). The live screen is
the **"BlueSky Hospital" Site Status** overview. Prototype only — not production.

## The screen (data-driven, one screen — not three)
**Site Status** (`src/pages/SiteStatus.jsx`): a single screen whose whole state —
headline, capacity bar (% + colour), grid/weather/modules/capacity stats, battery
rack, alerts, reports — is **DERIVED from live telemetry**. `Normal / Outage /
Charging` are **computed statuses, not separate screens**:
- Grid **off** → discharging → status *Outage* (bar drains, turns orange).
- Grid **on**, not full → *Charging* (yellow). Grid on + full → *Normal* (purple).
- The **"Cut grid / Restore grid"** control flips the root cause; batteries then
  discharge/recharge over time (`stepSim`), and everything else follows.
Controls: Contact Support (creates a ticket), Schedule Service (books a visit),
See all reports.

## Data model & the one seam (`src/mock/api.js`)
All screen data flows through `api.js` — never hardcode data in a screen.
- **Backend row (Supabase `site_status`)**: `{ grid: 'on'|'off', batteries:
  [{ id, name, soc }], updated_at }`. `soc` = state of charge (0–100).
- `api.getSiteStatus()` — reads the Supabase row, derives the full view (status,
  capacity = avg soc, `KWH`, healthy modules, per-battery alert when soc < 75).
- `api.setGrid(on)` — writes the grid flag to Supabase (the root cause).
- `api.stepSim()` — advances the discharge/recharge one tick, persists to Supabase.
- `api.createSupportTicket({name,message})` · `api.scheduleService({date,note})` ·
  `api.getSiteReports()`.
- Supabase config lives at the top of `api.js` (publishable anon key, RLS-guarded).
  If Supabase is unreachable it falls back to an in-memory copy, so edits never break.

## Broader PV domain (for grounding — `@pv/shared`)
PV also covers UPS **sizing** (SizingInput → SizingOutput: load kW, runtime,
voltage profile, rack/module layout, floor-weight) and **projects/documents**
(ProjectCardVM, GeneratedDocument, HubSpot deals). Use this terminology if a
change touches those areas; keep the real contract shapes.

## Terminology
site · rack · battery · **SoC** (state of charge) · **capacity** (avg SoC → KWH) ·
**grid** (on/off) · **outage** · **charging** · module · report · alert.

## Design system
- Dark theme, black + **Voltage-Purple** glow (`var(--bg)` + `var(--bg-glow)`).
- Fonts: **Space Grotesk** / **Space Mono** stand in for the licensed `PV Onsite`
  / `PV Onsite Mono` (swap via `@font-face` when the real files ship — the font
  vars already prefer them).
- All styles in `src/styles/theme.css` (class conventions: `.ss-*`, `.pl-*`).
  Add classes there; don't create separate CSS files. Icons = inline SVG, no emoji.

## What the AI may edit
Only: `src/pages/`, `src/components/`, `src/styles/`, `src/mock/`, `src/App.jsx`.
Everything else is protected.

## How to make changes
- Stay consistent with the data model, terminology and design system above.
- Wire data through `api.js`; keep telemetry shapes (`grid`, `batteries[].soc`).
- Small, faithful changes; preserve anything you're not deliberately changing.
