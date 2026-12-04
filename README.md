# Shmurat Almogim — 3D Architectural Walkthrough & Site Explorer

![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=0f172a)
![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-22c55e)

An interactive **3D architectural walkthrough, 406-unit residential site explorer, and real-world Haifa solar/shading simulator** built for evaluating apartments in the Shmurat Almogim residential project.

Built with **React 19 + TypeScript (strict) + Vite 6 + Tailwind CSS v4 + Three.js** (with a cleanly decoupled WebGL engine outside React's render loop), automated **Vitest** math & 3D geometry quality gates, **Playwright** headless WebGL E2E tests, and **GitHub Actions CI/CD** deploying directly to GitHub Pages.

---

## Key Features

- **3D Site & 406-Unit Explorer:** 15 extruded buildings across Plots 211/214/215, multi-criteria filtering (rooms, building, floor range, air directions, unit kind, target price), sorting/grouping, balcony orientation markers, and per-building **floors × apartments stacking charts**.
- **Live Site Sunlight Simulator:** scrub time of day and season (`21 Dec` / `20 Mar` / `21 Jun` / custom date) across the entire 15-building 3D site.
- **20 Procedural 3D Apartment Models:** metric geometry (`1 unit = 1 m`), procedural PBR textures, Mamad rooms, openings, furniture, mirror/rotation transforms (`mirrorX`, `northDeg`), and 3 camera modes (**Dollhouse**, **Top-Down Orthographic**, **WASD Walk**).
- **Haifa Solar Almanac & Neighbour Shading:** accurate `Asia/Jerusalem` DST solar angles + elevated apartment placement inside the 14 surrounding buildings with 10-minute raycast **direct-sun hours** for the balcony and living room.
- **Side-by-Side Compare Drawer:** shortlist up to 4 apartments and compare rooms, interior/outdoor areas, storage, air directions, verified balcony facing, and price/m² with one-click jumps to 3D or Top-Down Plan view.
- **3D Tape Measure & Blueprint Overlay:** floor point-to-point distance measurement and lazy-loaded `pdfjs-dist` crimson-ink overlay with 4-click similarity alignment persisted in IndexedDB.

---

## Architecture

```mermaid
flowchart LR
  subgraph UI["React 19 + Tailwind CSS v4 (src/components/)"]
    App["App.tsx\n(URL hash + state coordinator)"]
    SiteUI["SiteExplorer & UnitDetailsPanel"]
    AptUI["ApartmentHeader & ApartmentSidebar"]
    SharedUI["SunPanel, CompareDrawer, CompassHud"]
  end

  subgraph Domain["Pure TypeScript Domain (src/domain/)"]
    Solar["solar.ts\n(Haifa almanac + DST)"]
    Orient["orientation.ts\n(mirrorX / northDeg / facadeDist)"]
    Explorer["explorer.ts\n(filters, sorts, groups, compare)"]
  end

  subgraph Engine["Decoupled 3D Engine (src/engine/)"]
    WE["WalkthroughEngine.ts\n(60fps rAF loop, cameras, tools)"]
    Builders["builders.ts & textures.ts\n(procedural geometry + PBR)"]
    Site3D["siteBuilder.ts\n(15 buildings + procedural ground fallback)"]
    Sun3D["sunContext.ts\n(neighbour massing + 10-min raycast)"]
    Underlay["underlayStore.ts\n(lazy pdf.js + IndexedDB)"]
  end

  subgraph Data["Typed Data (src/data/)"]
    Apts["apartments/types{3,4,5,6}.ts\n(20 apartment models)"]
    SiteData["siteData.ts\n(406 units, 15 building polygons)"]
  end

  App --> SiteUI & AptUI & SharedUI
  App <-->|imperative API & snapshots| WE
  UI --> Domain
  WE --> Builders & Site3D & Sun3D & Underlay
  WE --> Domain
  WE --> Data
```

---

## How to Run

### Prerequisites
- **Node.js** `>= 20` and **npm** `>= 10`
- *(Optional)* **GNU Make** for `make` shortcuts (macOS / Linux / Git Bash / WSL)
- *(Optional)* **Python 3.10+** only if regenerating `src/data/siteData.ts` from local sales PDFs

### Step-by-Step Local Setup

1. **Clone the repository and enter the project folder:**
   ```bash
   git clone <your-repo-url>
   cd <repo-name>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or: make install
   ```

3. **Start the development server (with hot reload):**
   ```bash
   npm run dev
   # or: make dev
   ```
   Open **http://localhost:5173/** in your browser.
   - Default landing view (`#site`): 3D Site & 406-Unit Explorer
   - Direct deep links: `#site/B2-10` or `#T-T5G@2B-2-4/topdown`

4. **Build and preview the production bundle locally:**
   ```bash
   npm run build
   npm run preview
   # or: make build && make preview
   ```
   Open **http://localhost:4173/** to test the optimized static bundle.

5. **Run all tests and quality gates:**
   ```bash
   # TypeScript strict + ESLint + Vitest unit/geometry suite + Vite build
   npm run validate          # or: make validate

   # First-time Chromium download for Playwright E2E, then run browser smoke test
   npx playwright install chromium   # or: make e2e-install
   npm run test:e2e                  # or: make test-e2e
   ```

### Useful `Makefile` & `npm` Commands

| Task | `npm` command | `make` target |
| :--- | :--- | :--- |
| Show help | — | `make help` |
| Install deps | `npm install` | `make install` |
| Dev server | `npm run dev` | `make dev` |
| Production build | `npm run build` | `make build` |
| Preview build | `npm run preview` | `make preview` |
| Typecheck | `npm run typecheck` | `make typecheck` |
| Lint | `npm run lint` | `make lint` |
| Format code | `npm run format` | `make format` |
| Unit & geometry tests | `npm run test` | `make test` |
| Browser E2E test | `npm run test:e2e` | `make test-e2e` |
| Full CI gate | `npm run validate` | `make validate` |
| Full local gate + E2E | `npm run validate && npm run test:e2e` | `make check-all` |
| Regenerate site data | `python tools/build_site_data.py` | `make data-gen` |
| Clean build artifacts | — | `make clean` |

---

## Documentation

Detailed guides live in the [`docs/`](docs/) directory:

- **[Architecture Guide](docs/ARCHITECTURE.md)** — layered module boundaries, coordinate system, `mirrorX`/`northDeg` math, Haifa solar almanac, and procedural public-demo fallback
- **[Apartment Modeling & Data Guide](docs/MODELING_GUIDE.md)** — adding apartment types/variants, zero-Z-fighting floor standards, 4-click blueprint calibration, and regenerating `siteData.ts`
- **[Testing & Quality Gates](docs/TESTING.md)** — Vitest solar/orientation/geometry/inventory suites, Playwright headless WebGL E2E, and GitHub Actions CI
- **[Deployment Guide](docs/DEPLOYMENT.md)** — GitHub Pages auto-deploy setup, Vercel/Netlify settings, and handling optional local PDFs
- **[Contributing](CONTRIBUTING.md)** — PR workflow, architecture guidelines, and pre-PR checklist
- **[Changelog](CHANGELOG.md)** — release history

---

## Public Demo & Developer PDFs

Developer sales-plan PDFs (`blueprints/`) are intentionally git-ignored so copyrighted files are never pushed to GitHub:
- **3D Site Explorer** renders a procedural metric-grid & plot-zone ground texture automatically when the site-map PDF is absent.
- **Blueprint Overlay** lets anyone upload a local PDF or image directly in the browser (persisted privately in IndexedDB).

---

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, modeling standards, and PR guidelines.

Released under the [MIT License](LICENSE).
