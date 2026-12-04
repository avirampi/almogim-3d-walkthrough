# Almogim 3D Walkthrough — Review & Dev Plan
_Review date: 2026-12-03 · Reviewed: `almogim_apartments_3d_walkthrough_t_t5g_t_t5i_t_t5c.html` (1,753 lines), `ide_agent_handoff_guide.md`, and the sales-plan PDFs in the parent folder._

---

## 1. What the project is

One self-contained Three.js page (CDN importmap and Tailwind CDN) that procedurally models three 5-room apartment types (T-T5G, T-T5I, T-T5C) in Shmurat Almogim, Haifa. It has dollhouse, top-down and WASD walk modes, a sun slider, layer toggles and a tape measure. The structure is clean and easy to follow: shared builder helpers, plus a declarative `APARTMENTS` registry with an imperative `build()` per apartment.

Its real purpose is **helping choose an apartment**. So geometric and orientation accuracy matter more than visual polish.

---

## 2. Findings

### 🔴 Critical — accuracy

| # | Finding | Evidence |
|---|---|---|
| C1 | **T-T5C is modelled mirrored east↔west.** On the blueprint, the 9.38 m sun balcony (`מרפסת שמש מקורה`), the living room and the master suite are on the **East**. The kitchen, Mamad (2), laundry/AC niche and Bedroom 3's corner window are on the **West**. The model has all of this reversed, and calls it a "West Balcony". Room dimensions do match: Living 4.10×4.17, Dining 4.30×2.75, Kitchen 3.55×2.75, Mamad 3.20×2.75, Bed 3 3.45×2.80, Bed 4 2.80×3.35, Master 3.05×3.18. | `../Shmurat-Almogim-…-T-T5C-50.pdf`: the key plan shows צפון at top and מזרח on the right, with the north arrow pointing up. Model: `APARTMENTS['T-T5C']`, lines 1114–1345. |
| C2 | Because of C1, the **sun simulation gives the wrong answer for T-T5C**. The real balcony gets morning sun, but the model shows afternoon sun. For a buyer, this is the most decision-relevant output. | `updateSun()` line 1433 |
| C3 | The T-T5C subtitle says **Floors 2–4**. The plan's table lists floors **2, 3, 4, 5** (apts 5, 8, 11, 14). | line 1116 |
| C4 | **True north is assumed to be exactly "plan up" for every apartment.** Each type appears in several buildings (T-T5G in 7: B2, B4, B5, B6, B8, B9, B10, B12; T-T5I in C3, C11, C14). A copy may be mirrored or rotated in a different building, so orientation depends on *which unit* you're buying. | `pdftotext` scan of the floor-plan PDFs |
| C5 | **T-T5G has not been checked against its plan yet.** T-T5I *was* checked against building 3C (pp. 2, 5, 6): the west bedroom spine, SW master + bath, south living/balcony, east entry and Mamad between Bed 2 and Bed 3 all match. ✅ | — |

### 🟠 Important — correctness and robustness

| # | Finding | Where |
|---|---|---|
| I1 | **GPU memory leak on apartment switch.** `clearGroup()` removes meshes but never calls `geometry.dispose()` or `material.dispose()`. Each measure dot also creates a new material. | lines 1358, 1643 |
| I2 | **Z-fighting floors.** Overlapping floor rects sit at the same `y`, for example T-T5G porcelain `4.55–8.77` vs `3.67–4.65` (both y=0.015), and bath tile vs porcelain at yp 3.60–3.70. The overlaps flicker when you move the camera. | lines 703–715, similar in the other apartments |
| I3 | **Wall corners leave notches.** Walls are centred on their line and not extended by half their thickness, so exterior corners have a 0.11 × 0.11 m gap. | `addWall()` line 438 |
| I4 | **Walk mode has no collision.** You can walk through walls and out of the building. | `animate()` line 1695 |
| I5 | **Top-down is still a perspective, orbitable camera.** That is not a true plan view, so wall tops vs floor lines don't line up with the blueprint, which undercuts its stated purpose ("Blueprint Comparison View"). | `setCamMode('topdown')` |
| I6 | **Fake sun model.** The sun follows a fixed E→S→W arc peaking at 73° at 13:00, with no date or season. Haifa (32.8°N) actually ranges from about 34° (winter) to about 80° (summer) at noon. Israel DST also shifts solar noon by an hour. | `updateSun()` |
| I7 | **Every apartment sits at ground level** (y=0). Floors 1–5 differ in view and shading. Neighbouring buildings are not modelled. | — |
| I8 | The tape measure fires on orbit-drag release as well as on clicks. Turning measure off in top-down hides the top-down hint instead of restoring it. | lines 1617–1667 |
| I9 | `bg-white/8` is not a default Tailwind opacity step, so the teleport buttons get no background. The Tailwind **CDN** is dev-only and prints a console warning. | line 1416 |

### 🟡 Housekeeping

- The guide refers to `almogim_3d_walkthrough.html` and `GEMINI.md`. The real filenames differ, and there is no `CLAUDE.md`.
- The project is not a git repo, so no geometry edit can be undone.
- `blueprints/` doesn't exist yet, and the PDFs live in the parent folder with Hebrew names.
- The app depends on 3 CDNs (jsdelivr, Tailwind and Google Fonts), so it won't run offline.

---

## 3. Dev plan

Ordered by value to the apartment decision. Each phase ships on its own.

### Phase 0 — Setup (½ h)
1. `git init` and a first commit, so every later geometry change can be diffed and reverted.
2. Rename to `index.html`, and rename the guide to `CLAUDE.md` (fixing the filenames inside it).
3. Create `blueprints/` with a PNG per apartment type, cropped from the sales PDFs (T-T5G from B2 p.5, T-T5I from 3C p.5, T-T5C from the D15 sheet).
4. Vendor `three.module.js` and `OrbitControls.js` into `vendor/`, so the app works offline.

### Phase 1 — Make it correct (highest priority)
1. **Add a per-apartment transform: `{ mirrorX, rotationDeg, northOffsetDeg }`.** Apply it once inside the builders (wrap `px`/`pz`), not by editing hundreds of coordinates. This fixes C1 and covers mirrored or rotated copies in other buildings (C4).
2. **Fix T-T5C:** set `mirrorX: true`, rename "West Balcony" to "East Balcony", change the floors to 2–5, and re-check the room labels, teleport cameras and furniture after the flip.
3. **Blueprint underlay in Top-Down:** use an orthographic camera with rotation locked. Show the plan PNG on a plane at y=0.005, with an opacity slider and 2-point scale calibration (click two known points and enter the real distance). This becomes the standing verification tool (fixes I5).
4. **Verify T-T5G** against its plan using the underlay. Re-verify T-T5I and T-T5C after the flip.
5. **Pick the actual unit:** add a "Building / Apartment no." selector that sets the transform and floor height for the specific unit being considered (C4, I7).

### Phase 2 — Real sun and light (the buyer question)
1. Replace the arc with a real solar-position formula (SunCalc-style; lat 32.79, lon 34.99; Asia/Jerusalem with DST). Add a **date picker**, plus presets for Dec 21, Mar 21 and Jun 21.
2. Lift the apartment to floor elevation (≈ floor × 3.1 m) and add simple massing for the neighbouring buildings from the site plan (`מפת-מגרשים`), so shading is realistic.
3. **Sun-hours readout:** report how many direct-sun hours fall on the balcony and living window for the selected date. A sampled raycast every 15 min is enough.

### Phase 3 — Code health
1. Dispose geometries and materials on switch, and share one measure material (I1).
2. Snap wall ends by `thickness/2` at joints (I3). Give each floor material its own y-level, or remove the overlaps (I2).
3. Walk-mode collision: build a 2D segment list from `addWall` calls and push the camera out of a 0.25 m radius (I4).
4. Measure tool: only register a point if the pointer moved less than 4 px between down and up. Restore the hint for the current mode when measure is turned off (I8).
5. Replace the Tailwind CDN with ~80 lines of handwritten CSS (I9).
6. *(Optional, enables everything below)* Turn each `build()` into a **pure data spec** (`floors[]`, `walls[]`, `openings[]`, `furniture[]`). Add a validation pass that sums floor areas against the stated m² (127.0 / 126.4 / 128.3) and flags overlaps.

### Phase 4 — Decision features
1. **Compare panel:** areas, balcony orientation, room sizes and sun hours shown side-by-side for the shortlisted apartments.
2. **Add T-T3H** (3 rooms, 80.9 m² + 14.5 m² balcony; plan in the parent folder) and any other shortlisted types.
3. Hebrew labels / RTL toggle that matches the plan names (`ממ"ד`, `מרפסת שמש`, …).
4. Draggable furniture with saved layouts. Export to GLB and screenshot.
5. Mobile walk mode with an on-screen joystick.

---

## 4. Progress log
- **2026-12-03 — Phase 0 + Phase 1.1–1.3 done:** set up git, renamed files to `index.html` / `CLAUDE.md`, added `blueprints/` and `.claude/launch.json`. Added the per-apartment `transform` (mirrorX / northDeg). T-T5C is now flipped to its true orientation (East balcony, floors 2–5), which fixes C1–C3. Top-Down now uses an orthographic camera with an optional blueprint overlay (PDF via pdf.js or an image), 4-click alignment saved in IndexedDB, and a drag-vs-click fix for the measure tool (I5, I8). Added geometry disposal on apartment switch (I1, partial). Fixed the teleport-button class (I9, partial).
  - *Still open from Phase 0:* vendoring three.js for offline use. Shipped default `blueprint.xf` calibrations (each apartment needs one Align pass).
  - *Next:* Phase 1.4 (verify T-T5G against B2 with the overlay) and Phase 1.5 (unit selector).
- **2026-12-03 — Plans downloaded, T-T3H added, Phase 1.5 started:** indexed all 201 PDFs on the project page (`blueprints/site/urls.txt`). Downloaded 72 of them: every sheet for T3H, T5G, T5.5F, T5I and T5C, plus the site map, the neighbourhood map and the air-directions table. Added **T-T3H**, authored from 2B. Its 16 sheets became `variants` with a building selector. A rotated building is handled by `northDeg`, and a mirrored one by `mirrorX`. Top-Down now puts true north up. The header shows which way the balcony really faces. Added the URL hash `#TYPE@variant/mode`.
- **2026-12-03 — T-T5G verified (Phase 1.4):** all room sizes match the 2B sheet, but the model was rotated 90°. Its orientation was wrong: in 2B the balcony faces **West**, not South. Fixed it with `northDeg: 270`, and added 16 sheet variants plus floor 1 (orientation assumed). The balcony faces S only in 4B/9B, E in 5B/8B and N in 6B.
- **2026-12-03 — T-T5.5F added:** authored from the 2B sheet; 8 building variants (same pattern as T3H). The header balcony direction now accounts for `mirrorX`. Priority set by the user: largest apartments first (6 → 5.5 → 5 → 4.5 → 4 rooms; 3 rooms last).
  - *Next:* 6-room types (T6D, P6A, P6D, P6.5F; needs `fetch_plans.py --all`), then T5.5J / T5.5A, then the 5-room types (T5A, T5E, P5E), then T5I and T5C variants. After that, read the air-directions table into the compare panel.
- **2026-12-03 — All 6 / 5.5 / 5 / 4.5 / 4-room types added** (all 201 PDFs downloaded): T6D, P6A, P6D, P6.5F, T5.5J, T5.5A, T5A, T5E, P5E, T4.5C, T4K (+G4K), T4C (+G4C). Each was checked in Top-Down against its sheet (`#TYPE@variant/topdown`).
  - Penthouses (P*) come only from furnished marketing sheets without areas, so they are approximate (±10 cm).
  - T5E reuses T5A's geometry (identical room sizes, flipped N↔S).
  - Ground-floor "G" types share the plan of their T counterpart and are variants of it.
  - Added `matGrass` for private gardens.
  - *Next:* 3-room types (T3B, T3C, P3B, G3B, G3H), G5.5A / G5.5F, T5I / T5C building variants, and then the compare panel.
- **2026-12-03 — 3-room types and ground-floor variants added:** T3B (towers, + P3B), T3B-D (D13/D15, + G3B), T3C, G3H as T3H variants, G5.5F as a T5.5F variant, and G5.5A as a T5.5A variant. Each was checked in Top-Down against its sheet. **Every apartment type on the project page is now modelled.**
  - *Next:* T5I / T5C building variants, shipped `blueprint.xf` calibrations, and the compare panel (areas, balcony direction, air directions, sun hours).
- **2026-12-03 — Site & Units explorer (new landing page):** all **406 units** come from the ג-4 declaration: building, floor, apt no., type, areas, storage and target price. Air directions come from the developer's table. Each unit is linked to its 3D model and building variant (`tools/build_site_data.py`).
  - The 3D site has 15 extruded buildings on the site-map texture. Floors that match the filters are coloured by rooms; the others fade out.
  - The selected unit's floor turns amber, with an arrow on the side its balcony faces.
  - Filters: rooms, building, floor range, air directions, kind (regular / garden / penthouse), target-price only.
  - Sorts: rooms, building → floor, floor, area, balcony, price, price per m². Grouping: rooms / building / building + floor / floor / type.
  - The Buildings tab shows room-mix bars. Each building has a floors × apartments stacking chart. "Open 3D apartment" opens the model (dollhouse, plan + sales sheet, or walk).
  - The apartment view's 20 type tabs became one dropdown grouped by rooms.
  - Cross-check of model balcony bearings against the air table found three issues:
    - a parsing bug (cells without a separator);
    - T5C was missing `balconyDir`;
    - a conflict for B5 T5.5F. The 5B sheet shows the unit in the NE corner, while the table says N + W. The model follows the sheet, and the unit is flagged in the UI.
  - *Open:* 43 units link only to their type (no sheet for that building: T5I in C11/C14, T5C in D13, the penthouses, T4K in B2/B4–B8). P5G, P5H, P6C and P6F have no model (no sheets published).

- **2026-12-04 — Phase 2 (real sun) done:** fixes I6 and most of I7.
  - Solar altitude/azimuth for Haifa come from almanac formulas (≈0.3°). Local time follows Asia/Jerusalem with DST. Checked values: noon altitude 33.8° on 21 Dec and 80.7° on 21 Jun; on 21 Jun sunrise is 05:3x and sunset 19:5x.
  - The sidebar has a date picker with 21 Dec / 20 Mar / 21 Jun / Today presets, and shows sunrise, sunset and the sun's bearing. The sun goes down at night, and the site view uses the same sun.
  - In the apartment view, the unit is placed at its floor height, with the other 14 buildings extruded around it. These cast shadows, and are hidden in Top-Down.
  - "Direct sun" readout for the balcony and living room: hours, a timeline bar for the chosen day, and a 21 Dec / 20 Mar / 21 Jun table.
  - *Limits:* the unit's position along its facade is ±10 m and the ground is flat. Shading by the other wings of the unit's own building is not modelled. Units without a building sheet (`fit: 'type'`) get no neighbours.
  - *Next:* compare panel (Phase 4.1) with sun hours per shortlisted unit, and sun hours in the site unit list.

- **2026-12-04 — Production Architecture Conversion (v2.0) & Quality Gates:**
  - Migrated from the 6,800-line single-file `index.html` into a modular **Vite 6 + TypeScript (strict) + React 19 + Tailwind CSS v4 + Three.js** codebase (`src/domain/`, `src/engine/`, `src/data/`, `src/components/`) with zero CDN dependencies.
  - Fixed critical Phase 2 sign bugs in `sunDirection` (`az + northDeg`) and `ctxGroup` rotation (`-northDeg`), the 1-hour `fmtHM` rounding bug, `T-P6D`'s open terrace ceiling slab, and all **17 same-Y floor Z-fighting overlaps** (I2) plus `T-T5I` metadata.
  - Added **Side-by-Side Apartment Compare Drawer** (up to 4 shortlisted units, persisted in `localStorage`) and **collapsible Site Sunlight simulator** in the 3D Site Explorer.
  - Added procedural ground/plot fallback so the app runs cleanly on GitHub Pages without git-ignored sales PDFs.
  - Added **ESLint 9**, **Prettier**, **Vitest** (solar, orientation round-trip, all 20 models live build + 0 Z-fighting + 348 wall openings, 406-unit inventory), **Playwright** headless Chromium E2E test, and **GitHub Actions CI/CD** deploying to GitHub Pages.

## 5. Suggested next step
Add `variants` for the already-downloaded `T-T5I` (3C/11C/C14) and `T-T5C` (D13/D15) sheets (`+17` units upgraded from `type` → `exact`/`building`), add walk-mode wall collision (I4), and add live direct-sun hours into the Compare drawer.
