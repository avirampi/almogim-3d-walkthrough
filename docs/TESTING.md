# Testing & Quality Gates Guide

Every change is verified across **5 automated layers** locally and in GitHub Actions CI.

---

## 1. Quick Commands

```bash
# Run all static checks + unit tests + production build
npm run validate        # or: make validate

# Individual gates
npm run typecheck       # TypeScript strict check (tsc --noEmit)
npm run lint            # ESLint 9 flat config (TS + React Hooks)
npm run format:check    # Prettier formatting check
npm run test            # Vitest unit & 3D geometry suite
npm run test:watch      # Vitest interactive watch mode
npm run build           # Production Vite bundle
npm run test:e2e        # Playwright headless Chromium WebGL E2E
```

---

## 2. Vitest Suite (`src/__tests__/`)

| Test File | What It Verifies |
| :--- | :--- |
| [solar.test.ts](../src/__tests__/solar.test.ts) | `Asia/Jerusalem` DST (`UTC+2`/`UTC+3`), Haifa solstice/equinox altitudes & azimuths, `fmtHM` rounding across all **365 days of 2026**, `fmtDur`, `sunBarGradient` |
| [orientation.test.ts](../src/__tests__/orientation.test.ts) | Exact round-trip proof (`< 1e-9`) between `sunDirectionVec`, Three.js `ctxGroup` Y-rotation (`-northDeg`), and `computeBalconyBearing` across all `northDeg ∈ {0, 90, 180, 270}` × 8 bearings; physical spot-checks (`T-T5G@2B`, `T-T5C`, `T-T5E`, `T-P6.5F`); `facadeDistance` on all 15 buildings |
| [apartments.test.ts](../src/__tests__/apartments.test.ts) | Executes `build()` live for **all 20 apartment models (+ mirrored variants)** using Three.js; enforces **0 same-Y floor Z-fighting overlaps**, valid bounds/non-overlap on all **348 openings across 531 walls**, finite coordinates, room-label floor bounds, explicit `balconyDir` & `axisW`, and open rooftop terraces on all `T-P*` penthouses |
| [inventory.test.ts](../src/__tests__/inventory.test.ts) | Validates all **406 units** (unique IDs, building floor bounds, positive areas, `NESW` air directions, target-price integrity, model/variant resolution, balcony-vs-air-direction cross-check), all filter/sort/group combinations, and Compare shortlist cap (`MAX_COMPARE_UNITS = 4`) |

---

## 3. Playwright Browser E2E (`e2e/smoke.spec.ts`)

Runs headless Chromium with SwiftShader WebGL against the real production build (`npm run preview` on `127.0.0.1:4173`):

1. Loads `/` (Site Explorer), verifies WebGL `<canvas>` and `406 of 406 apartments`.
2. Toggles the **Site Sunlight Simulator** (`☀`) and selects `21 Jun`.
3. Filters to 5-room units, shortlists 2 units into the **Compare Drawer**, and opens the side-by-side table.
4. Launches a 3D apartment from the Compare Drawer and verifies **Direct sun** raycast results render.
5. Cycles **Top-Down → Walk → Dollhouse → Site & units** and asserts **zero `pageerror` and zero `console.error` events**.

First-time Playwright browser setup:

```bash
npx playwright install chromium
```

---

## 4. CI Pipeline (`.github/workflows/ci.yml`)

On every pull request and push to `main`:
1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run test`
5. `npm run build`
6. `npx playwright install --with-deps chromium`
7. `npm run test:e2e`
8. On `main` pushes only: uploads `dist/` and deploys to **GitHub Pages**.
