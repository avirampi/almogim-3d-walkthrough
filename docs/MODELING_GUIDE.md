# Apartment Modeling & Data Guide

How to author a new apartment type, add building variants, avoid Z-fighting, and regenerate the 406-unit site dataset.

---

## 1. Where Apartment Models Live

Models are grouped by room count under `src/data/apartments/`:

| File | Models |
| :--- | :--- |
| `types6.ts` | `T-T6D`, `T-P6A`, `T-P6D`, `T-P6.5F`, `T-P5E` |
| `types5.ts` | `T-T5G`, `T-T5I`, `T-T5C`, `T-T5.5F`, `T-T5.5J`, `T-T5.5A`, `T-T5A` (+ `T-T5E` in `index.ts`) |
| `types4.ts` | `T-T4.5C`, `T-T4K`, `T-T4C` |
| `types3.ts` | `T-T3H`, `T-T3B`, `T-T3C`, `T-T3B-D` |

All entries are merged in [src/data/apartments/index.ts](../src/data/apartments/index.ts), which also expands each variant's `file` field into `blueprint: { url: 'blueprints/site/<file>', page: 1 }`.

---

## 2. Architectural Standards (Enforced by Vitest)

Every apartment entry in `APARTMENTS` is automatically validated by `npm run test`:

1. **Required metadata:**
   - `title`, `subtitle`, `center`, `dollhouseCam`, `topdownY`, `fpsStart`
   - Explicit `balconyDir` (degrees clockwise from plan-up before `mirrorX`/`northDeg`)
   - Explicit `transform: { mirrorX, axisW, northDeg }` with **`axisW > 0`**
   - At least one outdoor anchor room (`id` matching `/^(balcony|terrace|garden)/`) and one living room (`id` matching `/^living/` or name containing `living`)
2. **Floor finish micro-elevations (Zero Z-fighting rule):**
   - `m.matDeck`: `0.0`
   - `m.matPorcelain`: `0.015`
   - `m.matOak`: `0.016`
   - `m.matBathTile`: `0.017` (`0.005` for technical ledges, `0.018` for raised wet-room inserts)
   - Never overlap two rectangles of the same finish at the same `y` — `apartments.test.ts` fails immediately on any same-Y overlap `> 2 cm`.
3. **Wall & opening dimensions:**
   - Exterior walls: `0.22 m` · Interior partitions: `0.10 m` · Mamad walls: `0.28 m` (`{ isMamad: true }`)
   - Openings: sliding doors `h 2.21, sill 0`; entry doors `1.00 × 2.10`; interior doors `0.72–0.80 × 2.10`; windows `h 1.15, sill 1.05`; Mamad blast window `1.00 × 1.00, sill 1.10`; blast door `0.80 × 2.05`.
   - Every opening must satisfy `0 <= offset`, `offset + width <= wallLength`, `sill + height <= CEILING_H`, and no overlapping openings on the same wall.
4. **Mirror safety:**
   - Always build geometry through `b.addFloorRect`, `b.addWall`, `b.addRailing`, `b.addBox`, `b.addBed`, `b.addDesk`, `b.addToilet`, `b.addVanity`, `b.addPlanter`. Never position custom meshes without `b.px()` / `b.ry()`.
5. **Penthouses (`T-P*`):**
   - Keep `b.addCeilingRect(...)` strictly over interior rooms so open terraces remain uncovered for the direct-sun raycaster.

---

## 3. Adding Building Variants

To map a building's sales sheet to an existing type without duplicating geometry:

```ts
variants: [
  {
    id: '5B-2-4',
    label: '5B · floors 2–4',
    file: '637-ALL_M211_מכר-637-211-5B-T-T5G-2-4-50.pdf',
    transform: { northDeg: 90 },
  },
],
```

Classify orientation from the sheet's key plan (`צפון = N`, `מזרח = E`, `דרום = S`, `מערב = W`):
- Same layout as reference sheet → `{}`
- Mirror image → `{ mirrorX: true, ... }`
- Rotated 90°/180°/270° → set `northDeg` accordingly, then verify with `npm run test` (which cross-checks every unit's `balconyBearing` against the developer's air-directions table).

---

## 4. Calibrating a Blueprint Overlay (`blueprint.xf`)

1. Start the dev server (`npm run dev`) and open the apartment in **Top-Down** view.
2. Load the sales PDF (automatically loaded if present in `blueprints/`, or upload via **Choose PDF / image…**).
3. Click **Align (4 clicks)**:
   - Click 1: sharp corner on crimson blueprint lines
   - Click 2: same corner on the 3D model
   - Click 3: second far-away blueprint corner
   - Click 4: same corner on the 3D model
4. Copy the `[underlay] <key> xf = {...}` JSON logged to the browser console into `blueprint.xf` to ship it as the default calibration.

---

## 5. Regenerating `src/data/siteData.ts`

If you have the local developer PDFs in `blueprints/site/` (`ג-4`, air-directions table, site map) and update `variants` in `src/data/apartments/`:

```bash
python tools/build_site_data.py
npm run test
```

Python dependencies for the data generator only: `pdfplumber`, `pypdfium2`, `numpy`, `Pillow`.
