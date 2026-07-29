# Project context — Proper Voltage (PV)

> Read this first. It grounds every AI edit in the real project: its domain, its
> data contracts (`@pv/shared`), and the three prototype screens. The prototype
> runs on mock data that MIRRORS the real contracts — keep the shapes true.
> Source of truth: the `Proper-Voltage-demo` codebase (`apps/api`, `@pv/shared`).

## What Proper Voltage is
A platform for **UPS (uninterruptible power supply) sizing and monitoring** for
data-center / critical-power projects. A rep configures a project's power needs;
the system computes the battery **rack/module layout**, validates it against the
room's floor loading, generates proposal documents, and monitors battery
telemetry. CRM data (contacts/deals) lives in **HubSpot**; the platform (RDS)
owns the engineering spec, documents, users, companies, and RBAC.

## The three prototype screens
- **Dashboard** — pipeline overview: KPI stat cards, a **projects** table
  (name, stage, value, contact person), recent **generated documents**, and a
  **New Project** modal.
- **Calculator** — the **UPS sizing** tool: enter a `SizingInput` → compute a
  `SizingOutput` (rack/module counts, total weight, pad coverage, the rack
  layout grid, and floor-weight pass/fail).
- **Telemetry** — battery **telemetry**: fleet summary, a unit table with
  **state of charge (SoC)**, and a SoC trend for the selected unit. Prototype
  states: **All good / Charging / Error / No event**.

## Domain & data contracts (`@pv/shared` — keep these shapes)
- **Company** (tenant): `id, name, hubspotCompanyId, createdAt`.
- **User**: `id, companyId, email, name, phone, role, permissions[]` (RBAC), `createdAt`.
- **Project**: `id, companyId, name, hubspotDealId, stage` (HubSpot deal stage),
  `clientContactId, upsConfigs[], createdAt`.
- **UpsConfig**: `id, label, input` (SizingInput), `output` (SizingOutput | null).
- **SizingInput**: `loadKw, runtimeMinutes, voltageProfile` (`208V | 400V | 480V`),
  `modbusTcpIp, room { lengthM, widthM, floorRatingKgPerM2 }`.
- **SizingOutput**: `rackCount, moduleCount, totalWeightKg, padCoverageM2,
  layout` (rack grid of `{row, col, modules}`), `floorWeight` (distributed load
  vs. room rating → pass/fail).
- **GeneratedDocument**: `id, projectId, type` (`PROPOSAL_QUOTE |
  TECHNICAL_DATA_SHEET | WARRANTY_TERMS`), `format` (`PDF | DOC | CSV | CAD |
  JPG | PNG`), `s3Key, createdAt`.
- **Backend** (NestJS, Zod-validated): modules for `companies, projects, sizing,
  users`. The sizing engine turns `SizingInput` → `SizingOutput` using the rules
  in `apps/api/.../sizing`.

## Terminology (use these words)
UPS · rack · module · **load (kW)** · **runtime / autonomy (minutes)** ·
**voltage profile** (208/400/480V) · **Modbus TCP/IP** · **floor rating / floor
weight** (kg/m²) · **pad coverage** · **sizing** · **UPS config** · **project
stage** (deal stage) · **proposal / data sheet / warranty** (document types) ·
**SoC** (state of charge).

## Data (the one seam)
All screen data goes through the mock API — never hardcode data in a screen.
- `src/mock/data.js` — records shaped like the `@pv/shared` contracts above.
- `src/mock/api.js` — async functions (e.g. `getProjects`, `createProject`,
  `computeSizing`, `getDocuments`, `getTelemetry`). Mirror the real contract
  shapes; when a screen needs new data, add it here in those same shapes.

## Design system
- Styles live in `src/styles/theme.css` (PV design tokens — colours, spacing,
  typography from the PV Figma). Add classes there; don't create separate CSS
  files. Reuse existing components (Card/StatCard, Table, Button, Input, Select,
  Modal, Form/FormRow) and match the existing class conventions.
- Icons are inline SVG. No emoji. Images become neutral placeholder blocks.

## What the AI may edit
Only: `src/pages/`, `src/components/`, `src/styles/`, `src/mock/`, `src/App.jsx`.
Everything else is protected.

## How to make changes
- Stay consistent with the contracts, terminology, and design system above.
- Wire data through the mock API and keep the real `@pv/shared` shapes.
- Small, faithful changes; preserve anything you are not deliberately changing.
