# Almogim Apartments — 3D Architectural Walkthrough (Developer Guide)

Context, architecture conventions, and workflows for continuing development of the project.

---

## 1. Tech Stack & Folder Structure

- **Frontend:** Vite 6 · TypeScript (strict) · React 19 · Tailwind CSS v4 · Three.js (`0.187`) · `pdfjs-dist` (lazy-loaded)
- **Quality:** ESLint 9 · Prettier · Vitest · Playwright (headless Chromium WebGL E2E) · GitHub Actions CI/CD → GitHub Pages

```text
project/
├── .github/workflows/ci.yml        # CI quality gates + GitHub Pages deployment
├── index.html                      # Minimal Vite HTML entry
├── package.json                    # Scripts: dev, build, typecheck, lint, test, test:e2e, validate
├── vite.config.ts                  # Vite + React + Tailwind v4 + Vitest config (base: './')
├── playwright.config.ts            # Headless Chromium SwiftShader WebGL E2E config
├── src/
│   ├── main.tsx & App.tsx          # React entry + top-level mode/hash coordinator
│   ├── index.css                   # Tailwind v4 + glassmorphism / HUD styles
│   ├── types/                      # apartment.ts, site.ts
│   ├── domain/                     # Pure TS math & logic (zero Three.js / React):
│   │   ├── solar.ts                #   Haifa solar almanac, Asia/Jerusalem DST, fmtHM, fmtDur
│   │   ├── orientation.ts          #   resolveUnitKey, computeBalconyBearing, facadeDistance
│   │   ├── explorer.ts             #   406-unit filters, sorts, groups, compare helpers
│   │   ├── projects.ts             #   Project/developer registry + per-project storage keys (nn:<id>:<name>)
│   │   └── unitStatus.ts           #   Choosing-period status (available/taken/mine), bulk marks, paste parser, undo
│   ├── config/cloud.ts             # Supabase URL + publishable key (empty → guest mode)
│   ├── services/cloudSync.ts       # Email-link sign-in + per-key localStorage ↔ Supabase sync (persist())
│   ├── storageKeys.ts              # localStorage keys; SYNCED_STORAGE_KEYS follow the signed-in user
│   ├── data/
│   │   ├── siteData.ts             # Generated 406 units, 15 building polygons, SITE_MAP
│   │   ├── projects.ts             # Neot Navon registry: developers → projects, plots, programs, public docs
│   │   ├── projectUnits.ts         # Generated units of other developers (Shbiro 218/222/223), no 3D models yet
│   │   └── apartments/             # 20 apartment models split by rooms (types3/4/5/6.ts + index.ts)
│   ├── engine/                     # Decoupled imperative Three.js engine (no React in rAF loop):
│   │   ├── textures.ts             #   Procedural canvas PBR textures + shared MaterialPalette
│   │   ├── builders.ts             #   Mirror-safe 3D builders (addFloorRect, addWall, addBed, …)
│   │   ├── siteBuilder.ts          #   15-building massing + procedural plot ground fallback
│   │   ├── sunContext.ts           #   Neighbouring buildings (`ctxGroup`) + 10-min raycast sun hours
│   │   ├── underlayStore.ts        #   Lazy pdf.js rasterizer, crimson inkify, IndexedDB persistence
│   │   └── WalkthroughEngine.ts    #   Scene lifecycle, cameras, controls, walk, measure, align
│   ├── components/                 # ApartmentsPage (full-page list, #units), AppNav, UndoToast,
│   │                               # SiteExplorer, UnitDetailsPanel, CompareDrawer, SunPanel,
│   │                               # ApartmentHeader, ApartmentSidebar, CompassHud, ModeHint
│   └── __tests__/                  # Vitest unit, solar, orientation, 20-model geometry & inventory tests
├── supabase/schema.sql             # user_state table + row-level security (run in Supabase SQL editor)
├── e2e/smoke.spec.ts               # Playwright browser E2E test
├── sources/neot-navon/            # Text unit tables copied from developer sites (input to build_project_units.py)
├── tools/
│   ├── fetch_plans.py              # Optional downloader for developer PDFs (blueprints/site/)
│   ├── build_site_data.py          # Regenerates src/data/siteData.ts from local PDFs + apartment variants
│   ├── build_project_units.py      # Regenerates src/data/projectUnits.ts from sources/neot-navon/
│   ├── extract_eshel_g4.py         # Eshel ג'4 PDF → sources/neot-navon/eshel-2183/units.csv
│   └── fetch_developer_docs.py     # Downloads every project's public docs (from projects.ts) to blueprints/<project>/
└── blueprints/                     # Optional local sales-plan PDFs (git-ignored)
```

---

## 2. Running & Validating Locally

```bash
npm install
npm run dev          # http://localhost:5173/
npm run validate     # typecheck + lint + Vitest + production build
npm run test:e2e     # Playwright headless Chromium E2E test against preview server
```

---

## 3. Coordinate System & Architectural Standards

All geometry is in **real-world meters**:

- `+X` = **East**, `+Y` = **Up** (`CEILING_H = 2.75 m`), plan `yp` (North) → Three.js `-Z` via `pz(yp) = -yp`.
- Wall thicknesses: exterior `0.22`, interior `0.10`, Mamad `0.28` (`isMamad: true`).
- Floor finish micro-elevations (enforced zero Z-fighting in Vitest):
  - `matDeck`: `0.0`, `matPorcelain`: `0.015`, `matOak`: `0.016`, `matBathTile`: `0.017` (`0.005` for technical ledges, `0.018` for raised wet-room inserts).
- Per-apartment `transform: { mirrorX, axisW, northDeg }`:
  - `mirrorX` reflects authored `x → axisW - x` via `b.px()` and flips rotations via `b.ry()`. Every apartment must declare explicit `axisW > 0` and explicit `balconyDir`.
  - `northDeg` is true North in degrees **clockwise** from plan-up (`-Z`).
    - Plan → True bearing: `(planAngle - northDeg) mod 360` (`computeBalconyBearing`)
    - True bearing → Plan angle: `az + northDeg` (`sunDirectionVec`)
    - North-up Site → Plan frame: `rotateY(-degToRad(northDeg))` (`SunContextController`)

---

## 4. Data Generation (`tools/build_site_data.py`)

Never edit `src/data/siteData.ts` by hand. After adding or changing `variants` in `src/data/apartments/*.ts`, rerun:

```bash
python tools/build_site_data.py
npm run test
```

### Other Neot Navon developers

Projects are grouped by developer in `src/data/projects.ts`. Each has an `ingest` level: `models` (Almogim:
units + 3D), `units` (unit table only), `docs` (documents found, table not parsed yet) or `listed` (tender/press
only). Units of non-Almogim projects carry `project` and ids `${project}:${b}-${apt}`; Almogim ids stay
`${b}-${apt}` and `project` undefined means `almogim-shmurat`. Never edit `src/data/projectUnits.ts` by hand:

```bash
python tools/build_project_units.py      # asserts the published unit counts and room mix
python tools/fetch_developer_docs.py     # optional: download every project's PDFs to blueprints/<project>/
```

### Placed buildings of the other developers

`tools/build_neot_navon_plan.py` georeferences zoning plan 304-0086512 and the neighbourhood map (from
`blueprints/`, git-ignored) and writes `src/data/neotNavonPlan.ts` (31 plots + 153 traced footprints). Never edit it
by hand. `src/data/neotNavonPlots.ts` lists every plot's developer, tender and storeys. `src/domain/neotNavon.ts` turns them into `NEOT_NAVON_MASSING` (storeys from `projectBuildings.ts`) used by
the 3D scene, sun hours and view analysis, and `CONTEXT_BLOCKS` (schematic blocks minus those replaced).
Open validation items and their status: `docs/TODO.md`.
