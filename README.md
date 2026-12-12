# HeatShield — India Occupational Heat & WBGT Command Platform

HeatShield is a full-stack TypeScript + React occupational thermal safety platform engineered for construction zones, traffic marshals, solar arrays, and outdoor delivery fleets across India. It pairs live hyperlocal WBGT heat-stress telemetry with Google Gemini multimodal AI, OpenStreetMap & Maps Grounding, a Three.js 3D rescue simulator, and strict role-based safety workflows. The UI is a single workspace with grouped navigation (Operations, Intelligence, Governance).

**Live demo:** https://heatshield-lfnv.onrender.com  ·  **Team:** NOVAIRE (Rachit Shah, Kartik Lahane, Purvish Nistane), built for Rack It Up 2026.

---

## Key Features

- **Live Thermal Telemetry & All-India Worksite Map**: Interactive OpenStreetMap / Leaflet field map tracking worksites across Gujarat and India, live coordinate inspection, and automatic multi-source weather failover (**Open-Meteo** -> **MET Norway Locationforecast** -> **wttr.in**).
- **Google Gemini Multi-Modal AI Suite** (server-proxied via `@google/genai`):
  - **Clinical Check-In Triage & AI Risk Assessment** (`gemini-4-hydrogen` / `gemini-3.1-flash-lite`)
  - **Visual Worksite PPE & Shade Audit** (camera/photo inspection for shade canopies, hydration drums, hard hats, and vests)
  - **Multilingual Neural Voice Alerts** (`gemini-3.8-flash-lite-tts` producing real playable WAV audio in Hindi, Gujarati, and Indian English)
  - **Worker Audio Check-In Transcription** (`gemini-3.5-transcribe`)
  - **48h Hyperlocal Heatwave & Shift Planner** + **Nearby Cooling Shelter & Hospital Grounding** (`googleMaps` tool via Gemini)
- **3D Heat Safety Rescue Simulator**: Interactive Three.js training simulation for deploying shade canopies, cooling water, and rest breaks under rising heat stress.
- **Team Roster**: Directors, Supervisors and HSE Engineers add workers (name, email, phone) and assign them to a worksite, with duplicate-email and unknown-site validation (`POST /api/workers`). Workers only ever see their own profile.
- **Alerts, Dispatch & Compliance Reports**: Supervisors raise and resolve heat alerts, symptoms reported at check-in auto-raise alerts, and a **CSV compliance report** (proof of protection) can be exported from the Reports view.
- **Google & Gemini Stack view**: An in-app architecture page listing every Google service the platform uses and how.
- **Privacy-Isolated Personal GPS**: Personal device location requires explicit opt-in consent, stays isolated per user outside employer worksite records, and can be permanently purged anytime via **Stop Tracking & Clear GPS**.
- **Role-Based Access Control (RBAC) & Local Persistence**: Salted `scrypt` password hashing, signed HS256 JWT sessions (`jose`), and atomic JSON persistence (`./data/heatshield-db.json`). Four roles (`SafetyDirector`, `SiteSupervisor`, `HseEngineer`, `Worker`); self-registration strictly assigns least-privilege `Worker` access.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet (`react-leaflet`), Recharts, Three.js, Lucide Icons
- **Backend**: Express, Node.js, `@google/genai`, `jose`, `dotenv`
- **Weather & Geocoding**: Open-Meteo, MET Norway (`api.met.no`), `wttr.in`, OpenStreetMap Nominatim

---

## Quick Start (Requires Only `GEMINI_API_KEY`)

You only need a **Google Gemini API key** to run the full application locally—no external database, cloud billing keys, or extra secrets are required. If `JWT_SIGNING_SECRET` is not set, the server automatically generates and persists a local signing key under `./data/.jwt-secret`. If `VITE_GOOGLE_MAPS_API_KEY` is not provided, the Live Thermal Heat Map renders seamlessly with OpenStreetMap while shelter grounding continues to work through the Gemini API.

### 1. Clone & Install

```bash
git clone https://github.com/ShahRachit30/HeatShield.git
cd HeatShield
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Add your Gemini API key to `.env`:

```env
GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 4. Production Build & Start

```bash
npm run build
NODE_ENV=production npm start
```

---

## Default Staff Accounts & Roles

| Email | Default Password | Role |
| --- | --- | --- |
| `director@heatshield.in` | `HeatShield#Director1` | `SafetyDirector` (full access, role promotions, baseline reset) |
| `supervisor@heatshield.in` | `HeatShield#Supervisor1` | `SiteSupervisor` (sites, workers, heatwave drills, alerts, reports) |
| `worker@heatshield.in` | `HeatShield#Worker1` | `Worker` (telemetry read, personal GPS consent, check-ins) |

New accounts created via **Create Account** automatically start as `Worker` and can be promoted by a `SafetyDirector` via `POST /api/admin/users/role`. Privileged roles (`SafetyDirector`, `SiteSupervisor`, `HseEngineer`) can manage worksites, alerts, the Team Roster and reports.

Default passwords can be overridden with `INITIAL_DIRECTOR_PASSWORD`, `INITIAL_SUPERVISOR_PASSWORD` and `INITIAL_WORKER_PASSWORD`. Change them for any public deployment.

---

## App Views

| Group | Views |
| --- | --- |
| Operations | Command Overview, All-India Worksite Map, Live Thermal Heat Map, Worker Check-Ins, Team Roster (privileged roles), Alerts & Dispatch |
| Intelligence | AI Risk Assessment, Gemini Multi-Modal AI, 3D Rescue Simulator |
| Governance | Compliance Reports (privileged roles), Google & Gemini Stack |

---

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Gemini key (never use a `VITE_` prefix) |
| `VITE_GOOGLE_MAPS_API_KEY` | No | Enables the Google Maps heat layer; OpenStreetMap is used otherwise |
| `JWT_SIGNING_SECRET` | No | Session signing key; auto-generated under `./data/.jwt-secret` if unset |
| `HEATSHIELD_DATA_FILE` | No | Path of the JSON store (default `./data/heatshield-db.json`) |
| `PORT` | No | Server port (default `3000`) |
| `ALLOWED_ORIGIN` | No | CORS origin (default `http://localhost:3000`) |

---

## API Overview

All routes except `/api/health` and `/api/auth/*` require a signed session token.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Operations | `GET /api/dashboard`, `GET`/`POST /api/workers`, `PATCH /api/sites/:id`, `POST /api/checkins`, `POST`/`PATCH /api/alerts` |
| Weather | `POST /api/weather/sync`, `POST /api/weather/live-at`, `GET /api/weather/search-location` |
| Privacy | `GET`/`POST /api/consent`, `GET`/`POST`/`DELETE /api/gps` |
| Gemini AI | `/api/ai/assess-risk`, `/triage-checkin`, `/inspect-site-ppe`, `/voice-alert`, `/transcribe-checkin`, `/forecast-heatwave`, `/compliance-brief`, plus `POST /api/maps/cooling-grounding` |
| Governance | `GET /api/reports`, `GET /api/reports/export` (CSV), `POST /api/admin/users/role` |

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express API + Vite dev server on port `3000` |
| `npm run build` | Build production frontend bundle to `dist/` |
| `npm start` | Start production Express server serving `dist/` and `/api/*` |
| `npm test` | Run unit & backend integration tests (`tsx --test`, 21 tests) |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |

---

## Project Structure

```text
.
├── server.ts                 # Express API routes, Gemini AI proxies, weather sync & Vite/static host
├── server/
│   ├── auth.ts               # HS256 JWT signing/verification & RBAC middleware
│   ├── store.ts              # Local persistent atomic JSON store, seeded staff/workers & test memory store
│   └── weather.ts            # Multi-source live weather failover & Nominatim reverse geocoding
├── src/
│   ├── components/           # Workspace layout, dashboard, maps, 3D simulator, Gemini suite, check-ins, Team Roster, alerts, reports
│   ├── data/                 # Regional worksite seeds
│   ├── services/             # Frontend auth & API client
│   ├── types/                # Shared TypeScript interfaces
│   └── utils/                # WBGT physics, RBAC rules, check-in signal triage & unit tests
└── tests/
    └── api.test.ts           # Full API, RBAC, roster, weather failover & persistence integration suite
```

---

## License

Licensed under the Apache License 2.0.

---

## Note

`src/data/seedData.ts` and `src/data/indiaSites.ts` contain starter sample data (8 Indian worksites, one check-in, one alert) and `server/store.ts` seeds four sample workers for the Team Roster. Replace them with your own real sites as needed.
