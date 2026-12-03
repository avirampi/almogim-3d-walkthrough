# Almogim Apartments — 3D Architectural Walkthrough (Project Guide)

Context, conventions and workflows for any IDE / AI coding agent (Claude Code, Cursor, Gemini…) continuing development of `index.html`. See `DEV_PLAN.md` for the review findings and roadmap.

---

## 1. Folder Structure

~~~text
project/
├── index.html          # Self-contained 3D web app (T-T5G, T-T5I, T-T5C)
├── CLAUDE.md           # This guide (copy to GEMINI.md / .cursor/rules if needed)
├── DEV_PLAN.md         # Review findings + phased dev plan
├── .claude/launch.json # Preview server config (python http.server :8765)
├── tools/
│   ├── fetch_plans.py      # user-run downloader for the developer's PDFs
│   └── build_site_data.py  # regenerates the Site & Units data block in index.html (see §4)
└── blueprints/         # Sales-plan PDFs used by the Blueprint Overlay (git-ignored)
    ├── T-T5C.pdf          # single-unit sheet, building D15 (plot 215)
    ├── T-T3H.pdf          # single-unit sheet, building 10B (plot 214) — modelled from the 2B sheet in site/
    ├── bldg-211-B2.pdf    # floor plans, building B2 (contains T-T5G, pages 1/5/7)
    ├── bldg-211-C3.pdf    # floor plans, building C3 (contains T-T5I, pages 2/5/6)
    └── site/              # sheets downloaded from the developer's site (Hebrew names)
        └── urls.txt       # every plan URL on the project page (201 PDFs)
~~~

The site blocks scripted downloads behind bot protection. To fetch more sheets, the user runs a small downloader themselves
(`python tools/fetch_plans.py [--all]`, which reads `blueprints/site/urls.txt`). Each unit sheet is drawn **north-up**.

The original sales PDFs (Hebrew file names) live one folder up, in `..`.

---

## 2. Running Locally

ES modules + `fetch()` of the blueprint PDFs need an HTTP server (not `file://`):

~~~bash
python -m http.server 8765
# open http://localhost:8765/
~~~

CDN dependencies: three@0.187.0 (jsdelivr importmap), pdfjs-dist@4.10.38 (lazy-loaded only when a PDF overlay is shown), Tailwind CDN, Google Fonts. Vendoring these into `./vendor/` for offline use is still TODO (DEV_PLAN Phase 0).

---

## 3. Coordinate System & Architectural Standards

All geometry is in **real-world meters**.

- `+X` = **East**, `+Y` = **Up** (`H = 2.75 m` ceiling), plan `yp` (North) → Three.js `-Z` via `pz(yp) = -yp`.
  So **North = −Z, South = +Z, East = +X, West = −X** (assuming plan-up is true north; see `northDeg`).
- Wall thicknesses: exterior `0.22`, interior `0.10`, Mamad `0.28` (`isMamad: true`).
- Openings: balcony sliding door `h 2.21, sill 0`; entry door `1.00 × 2.10`; interior doors `0.72–0.80 × 2.10`;
  windows `h 1.15, sill 1.05`; Mamad blast window `1.00 × 1.00, sill 1.10`; blast door `0.80 × 2.05`.

### Per-apartment transform (`transform` in each `APARTMENTS` entry)

~~~js
transform: { mirrorX: true, axisW: 13.60, northDeg: 0 }
~~~

- `mirrorX` reflects the *authored* x coordinates (`x → axisW − x`) at build time. **Every builder must
  pass x through `px()`** and Y-rotations / door swings through `ry()`; `addBed` swaps `'east'`/`'west'`.
  Room label/camera coordinates are mapped automatically by `computeView()`.
  Use it when a type was authored mirrored (T-T5C) or a building contains a mirrored copy of a type.
- `northDeg` = true north, degrees clockwise from plan-up. Drives the sun, the compass HUD and Top-Down
  (which turns so true north is at the top of the screen). A building copy **rotated** by 90/180/270° needs no new
  geometry: it is the same plan with a different `northDeg`.

### Per-building variants (`variants` in an `APARTMENTS` entry)

~~~js
variants: [{ id: '5B-2-4', label: '5B · floors 2–4', file: '<sheet in blueprints/site>', transform: { northDeg: 180 } }]
~~~

- A variant overrides `transform` (merged over the type's) and `blueprint` (built from `file`). A selector appears next
  to the tabs; the header shows the true direction the balcony faces (`balconyDir`, degrees clockwise from plan-up).
- Unit keys are `TYPE@variantId`. They are used for the URL hash (`index.html#T-T3H@5B-2-4/topdown`) and as the overlay's IndexedDB key.
- To classify a sheet, compare it with the reference sheet: same layout means `{}`. Mirror image means `mirrorX`. Kitchen
  side facing W/S/E means `northDeg` 90/180/270 (after any mirror).

---

## 4. Codebase Map (`index.html`)

| Section | Purpose |
| :--- | :--- |
| **1. Scene & Renderer** | Scene, perspective camera, `OrbitControls`, tone mapping, shadows; `pz`, `xf`, `px`, `ry` |
| **2. Procedural Textures** | Canvas-generated porcelain, bath tile, oak, decking |
| **3. Lighting & Groups** | Hemisphere + sun light; `archGroup`, `furnitureGroup`, `ceilingGroup`, `measureGroup` |
| **4. Builder Helpers** | `addFloorRect`, `addWall`, `addRailing`, `addLouverWall`, `addCeilingRect`, `addBox`, `addBed`, `addDesk`, `addToilet`, `addVanity`, `addPlanter` |
| **5. `APARTMENTS` Registry** | Metadata, `transform`, `blueprint`, camera presets, rooms, `build()` |
| **6. Loader** | `loadApartment()` applies the transform, rebuilds geometry/labels/teleport buttons, loads the overlay |
| **7. Sun** | Simplified E→S→W arc in true-compass bearings (real solar position = Phase 2) |
| **8. Cameras** | Dollhouse + Walk (perspective); **Top-Down = orthographic, north-up, rotation locked** |
| **9. Layers / Sidebar** | Layer toggles, sidebar collapse |
| **10. Click Tools** | Tape measure + blueprint align (clicks ignored if the pointer moved > 5 px) |
| **11. Blueprint Overlay** | PDF/image → crimson "ink" texture under/over the model in Top-Down; 2-point alignment; IndexedDB persistence |
| **13. Site & Units Explorer** | Landing page: 3D massing of the 15 buildings, unit list (filter / sort / group), per-building stacking chart, "Open 3D apartment" |
| **12. Animation Loop** | Camera lerp, WASD walk, compass, label projection, render |

### Site & Units explorer (two app levels)

- `appMode` is `'site'` (all buildings; the default when the URL has no hash, `#site`, `#site/B2-14`) or `'apt'`
  (one model, `#TYPE@variant/mode`). `enterSite(unitId)` / `exitSite(key, mode)` switch; the apartment UI hides via `body.site-mode`.
- Data comes from a **generated block** (`/* @generated by tools/build_site_data.py */`: `UNITS_RAW`, `BUILDINGS`, `SITE_MAP`).
  Never edit it by hand; rerun `python tools/build_site_data.py` (needs pdfplumber, pypdfium2, numpy, Pillow) after adding
  or changing `variants`. Sources: the ג-4 area/price declaration (all 406 units), the air-directions table, the site map.
- Each unit's `m` is its model key (`TYPE@variant`) and `fit` says how good the link is: `exact` (sheet for this building
  and floor), `building` (same building, another floor range), `type` (no sheet for this building: orientation unknown).
  `AUTHORED_IN` / `G_TO_T` / `AIR_NOTES` in the tool hold the hand-checked exceptions.
- Footprints are traced from the marketing site map (≈ 6.3 px/m, ±2 m, north-up); floors are 3.15 m. Approximate massing only.
- Check model orientation against the developer's air table in the browser console:
  `almogim.UNITS.filter(u => u.m && u.fit !== 'type' && !u.air.includes('NESW'[Math.round(almogim.balconyBearing(u.m) / 90) % 4]))`
  → only the B5 T5.5F stack (a known error in the air table, see `AIR_NOTES`).

### Blueprint Overlay

- Each apartment has `blueprint: { url, page, xf? }`. The user can load any PDF/image instead; the source, page,
  opacity and alignment are saved per apartment in IndexedDB (`almogim-walkthrough` / `underlays`). **Reset** clears them.
- **Align (4 clicks):** blueprint point → same point on the model → second blueprint point → same model point.
  Solves scale + rotation + translation (rotation snaps to 90° multiples within 2°). Repeat to refine.
- After aligning, the console prints `[underlay] <apt> xf = {...}`. Paste that object into
  `blueprint.xf` to make it the shipped default.

---

## 5. Modeling Rules & Lessons Learned

1. **Verify every wall/door edit in Top-Down against the Blueprint Overlay** before tuning furniture.
2. **Check orientation from the sheet's key plan** (צפון = N, דרום = S, מזרח = E, מערב = W), not from memory.
   T-T5C was originally modelled mirrored (balcony on the West); the real sun balcony faces **East**.
3. The same apartment type appears in several buildings and may be mirrored or rotated there. Model the type once and
   express each building's variant with `transform`.
4. Anchor wet rooms to structural spines; avoid leftover partitions behind doors.
5. Keep the app a single self-contained file (no build step). The only external assets allowed are the local `blueprints/` files.

---

## 6. Included Apartments

| Model | Interior | Balcony | Floor(s) | Orientation check | Key Layout Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T-T5G** | 127.0 m² | 25.7 m² L (faces W in 2B/10B, S in 4B/9B, E in 5B/8B, N in 6B) | Floors 1–5 in 2B, 4B, 5B, 6B, 8B, 9B, 10B, 12B | ✅ room sizes match the sheets; 16 sheets in `variants`. The model is authored **rotated 90°** (its plan-up is the sheets' East), so 2B = `northDeg 270` | Bedroom spine (1-2-3-Mamad) + L balcony by the master; kitchen/dining/living on the other side |
| **T-T5I** | 126.4 m² | 31.0 m² South | Floor 1 (Apt 3), also floors 2–5 | ✅ matches building C3 | South living + kitchen, Mamad between Bed 2 & Bed 3 |
| **T-T5C** | 128.3 m² | 43.7 m² **East** (9.38 m) | Floors 2–5 (Apts 5/8/11/14) | ✅ fixed via `mirrorX` | East sun balcony, SW kitchen, West Mamad, NW Bed 3 corner window |
| **T-T5.5F** | 138.2 m² | 35.5 m² covered, 3.18 × 9.60 | Floors 2–4 in 2B, 4B, 5B, 6B, 8B, 9B, 10B, 12B | ✅ authored from 2B; 2B/4B/6B checked in Top-Down vs sheets; same building pattern as T-T3H | West balcony along living + Bed 2; NW living/kitchen with island; SW master suite; Bed 3 (2.00 wide), Bed 4, Mamad along the South |
| **T-T6D** | 157 m² | 57.6 m² West | Towers A1/A7, floors 2–7 | ✅ A1 sheet; 4 variants, all `{}` | 6 rooms; long West balcony |
| **T-P6A** | ≈ (marketing) | ≈110 m² West terrace + pool, ≈24 m² NE | Tower top | ⚠️ marketing sheet only (±10 cm) | Bedroom wing along the North; Mamad + NE terrace East |
| **T-P6D** | ≈ (marketing) | ≈70.8 m² West L-terrace + pool | Tower top | ⚠️ marketing sheet only | North bedroom row; en-suite bedroom by the entry |
| **T-P6.5F** | ≈ (marketing) | ≈153 m² terrace N + W + pool | Tower top | ⚠️ marketing sheet; **its north arrow points page-left** → `northDeg 270` | 6.5 rooms; authored in the page frame |
| **T-T5.5J** | 133.4 m² | 34.8 m² South (11.05 × 2.65) | 3C 2–3, C14 2–4, 11C 2 | ✅ 3C + 11C checked | 11C = `northDeg 270` (balcony W) |
| **T-T5.5A** | 136.1 m² | 38.4 m² South (12.23 × 2.63) | D15 2–5, D13 2–4 | ✅ both checked | D13 = `mirrorX`; **G5.5A** (D13 lower ground) = `mirrorX` |
| **T-T5A** | 125.9 m² | 30.1 m² **North** (9.63 × 2.60) | A1/A7 floors 2–16 | ✅ A1 2–4 | 6 tower variants, all `{}` |
| **T-T5E** | 125.4–126.0 m² | 30.1 m² South | A1/A7 floors 2–16 | ✅ A1 2–4 | **Same plan as T5A flipped N↔S** (`mirrorX` + `northDeg 180`); defined as `{...APARTMENTS['T-T5A']}` |
| **T-P5E** | ≈ (marketing) | ≈58.7 m² West terrace + pool | Tower top | ⚠️ marketing sheet only | Bedroom wing East |
| **T-T4.5C** | 114.5 m² | 23.4 m² West (2.90 × 6.75) | A1/A7 floors 5–16 | ✅ A1 5–7 | Mamad = the 2.82 × 3.24 North room (100/100 window) |
| **T-T4K** | 107.2 m² + garden | 24.2 m² West L | Ground floor 10B, 9B, 12B; **G4K** 9B lower ground | ✅ 10B + 12B | 9B `northDeg 90`, 12B `mirrorX`+`180`; G4K = same plan |
| **T-T4C** | 102.5 m² + garden | 43.7 m² West | D13 ground floor; **G4C** D15 floor 1 | ✅ both | G4C = `mirrorX` |
| **T-T3H** | 80.9 m² (81.9 in 4B/5B/6B) | 14.5 m² covered | Floors 2–5 in 2B, 4B, 5B, 6B, 8B, 9B, 10B, 12B | ✅ 16 sheets classified into `variants`; overlay alignment still to do | Authored from 2B: West entry, NW kitchen, SW living + balcony, East Mamad, South master + SE ensuite. **G3H** (10B/8B/9B/12B ground, garden) = 4 more variants |
| **T-T3B** | 80.9 m² | 16.0 m² East | Towers A1/A7 floors 2–16; **P3B** top | ✅ A1 + A7 | Living + kitchen S, Mamad centre, master N |
| **T-T3B-D** | 80.7 m² | 19.4 m² South (5.90 × 2.63) | D15 1–5, D13 1–4; **G3B** ground | ✅ D15 + D13 | **Different plan from the tower T3B**, same name. D13 = `mirrorX` |
| **T-T3C** | 84.9 m² | 23.8 m² West (2.90 × 6.75) | A1/A7 floors 2–4, A7 floor 1 | ✅ A1 + A7 F1 | Mamad NE (282 × 323), master NW, bath/laundry column E |

---

## 7. Continuation Prompts

### Add a New Apartment
~~~text
Read CLAUDE.md and index.html. Add apartment [NAME] from blueprints/[FILE] page [N].
Step 1: Extract room dimensions, wall coordinates, Mamad, openings, and the orientation from the key plan into a table (no edits yet).
Step 2: After I confirm, add it to APARTMENTS (with transform + blueprint), add a switcher tab, and verify in Top-Down with the overlay.
~~~

### Fine-Tune a Room
~~~text
Read CLAUDE.md and index.html. In [APT], update [ROOM] to [...]. Pass x through px() and keep the single-file structure.
~~~
