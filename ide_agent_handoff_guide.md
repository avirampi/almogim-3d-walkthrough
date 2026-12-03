# Almogim Apartments — 3D Architectural Walkthrough (Project Handoff)

This file provides full architectural context, codebase conventions, local run instructions, and prompting workflows so any IDE or AI coding agent (**Gemini Desktop / CLI, VS Code, Cursor, Claude Code**) can continue developing `almogim_3d_walkthrough.html` without losing context.

---

## 1. Recommended Local Folder Structure

Save the HTML file and this guide in the same folder on your computer:

~~~text
almogim-3d-walkthrough/
├── almogim_3d_walkthrough.html   # Main self-contained 3D web app (T-T5G, T-T5I, T-T5C)
├── GEMINI.md                     # This context & rules file (also usable as CLAUDE.md / .cursorrules)
└── blueprints/                   # Optional: keep your source PDFs/PNGs here for reference
    ├── T-T5G.pdf
    ├── T-T5I.pdf
    └── T-T5C.pdf
~~~

> **Tip for other IDEs:**
> - **Gemini CLI / Antigravity / Gemini Code Assist:** Automatically reads `GEMINI.md`.
> - **Claude Code:** Copy or symlink `GEMINI.md` to `CLAUDE.md`.
> - **Cursor:** Reference `@GEMINI.md` in chat or copy into `.cursor/rules/architecture.mdc`.

---

## 2. Running Locally

Because the app uses ES Modules (`import * as THREE from 'three'`) via an `<script type="importmap">`, run it through a lightweight local server:

**Option A — Python (Built-in on macOS / Linux / Windows):**
~~~bash
cd almogim-3d-walkthrough
python3 -m http.server 8000
# Open http://localhost:8000/almogim_3d_walkthrough.html
~~~

**Option B — Node.js:**
~~~bash
npx serve .
~~~

**Option C — VS Code:**
Install the **Live Server** extension, right-click `almogim_3d_walkthrough.html`, and select **Open with Live Server**.

### Going 100% Offline (Optional)
Download `three.module.js` and `OrbitControls.js` (`three@0.187.0`) into a `./vendor/` folder and update the `<script type="importmap">` in `almogim_3d_walkthrough.html`:

~~~json
{
  "imports": {
    "three": "./vendor/three.module.js",
    "three/addons/": "./vendor/"
  }
}
~~~

---

## 3. Coordinate System & Architectural Standards

All geometry in `almogim_3d_walkthrough.html` uses **real-world meters**:

- **Plan-to-3D Mapping:**
  - `+X` = **East** (right on blueprint)
  - `+Y` (height) = **Up** (`H = 2.75 m` standard Israeli ceiling height)
  - `yp` (plan North) maps to Three.js `-Z` via `const pz = (yp) => -yp;`
  - Therefore: **North = `-Z`**, **South = `+Z`**, **East = `+X`**, **West = `-X`**.
- **Standard Wall Thicknesses:**
  - Exterior walls: `0.22 m`
  - Interior partitions: `0.10 m`
  - Mamad (reinforced safe room): `0.28 m` (rendered with `isMamad: true` and darker concrete top cap)
- **Standard Opening Heights:**
  - Balcony sliding doors: `height: 2.21 m`, `sill: 0.0 m`
  - Entry door: `width: 1.00 m`, `height: 2.10 m`
  - Interior doors: `width: 0.72–0.80 m`, `height: 2.10 m`
  - Standard windows: `height: 1.15 m`, `sill: 1.05 m`
  - Mamad blast window: `1.00 × 1.00 m`, `sill: 1.10 m`
  - Mamad blast door: `0.80 × 2.05 m`, outward-swinging

---

## 4. Codebase Map (`almogim_3d_walkthrough.html`)

The app is intentionally kept in a **single HTML file** for instant preview and zero build steps:

| Section | Purpose |
| :--- | :--- |
| **1. Scene & Renderer** | `THREE.Scene`, `PerspectiveCamera`, `OrbitControls`, ACES Filmic tone mapping, soft shadows |
| **2. Procedural Textures** | Canvas-generated porcelain tiles, bathroom ceramic, light oak planks, balcony wood decking (no external image URLs) |
| **3. Lighting & Groups** | `HemisphereLight`, directional `sunLight` (2048px shadow map), scene groups (`archGroup`, `furnitureGroup`, `ceilingGroup`, `measureGroup`) |
| **4. Builder Helpers** | Reusable parametric functions (see API below) |
| **5. `APARTMENTS` Registry** | Declarative apartment definitions (`T-T5G`, `T-T5I`, `T-T5C`), each containing metadata, camera presets, room labels, and a `build()` function |
| **6. Switcher Engine** | `loadApartment(aptId)` clears groups, rebuilds geometry/labels/teleport buttons, and resets lighting |
| **7. Dynamic Sun** | True compass East → South → West solar arc (`06:00–20:00`) |
| **8–11. UX Tools** | Dollhouse / Top-Down / First-Person WASD walk, live compass rose HUD, layer toggles, point-to-point Tape Measure |

### Core Builder Functions
- `addFloorRect(x1, yp1, x2, yp2, material, y = 0.01)` — Adds a floor slab.
- `addWall(x1, yp1, x2, yp2, thickness, { openings, isMamad, height })` — Builds walls with true cut-out openings (`window`, `sliding_door`, `blast_window`, `door`, `entry_door`, `blast_door`).
- `addRailing(x1, yp1, x2, yp2, height = 1.05)` — Aluminum + glass balcony balustrade.
- `addLouverWall(x1, yp1, x2, yp2)` — Slatted aluminum AC/laundry niche screen (`מסתור כביסה`).
- `addCeilingRect(x1, yp1, x2, yp2)` — Toggleable roof/soffit slab.
- Furniture helpers: `addBox(...)`, `addBed(cx, cyp, w, len, headDir)`, `addDesk(cx, cyp, w, d, rotY)`, `addToilet(x, yp, rotY)`, `addVanity(x, yp, w, d, rotY)`, `addPlanter(x, yp)`.

---

## 5. Modeling Rules & Lessons Learned (Important for AI Agents)

1. **Always anchor wet rooms to structural spines:** Never leave a Guest WC (`ש.אורחים`) floating. Connect it cleanly to the Living/Dining divider wall, Kitchen wall, and plumbing shaft.
2. **Avoid double-door corridor airlocks:** When placing a Master Suite entry door across a corridor, verify there is no leftover partition behind it, and extend the bedroom oak flooring cleanly up to the threshold.
3. **Always verify in Top-Down mode:** After any wall or door edit, compare the Top-Down view directly against the PDF blueprint before tuning furniture.
4. **Keep the file self-contained:** Do not introduce external image textures or npm build tooling unless explicitly requested.

---

## 6. Included Apartments Summary

| Model | Interior | Balcony | Floor(s) | Key Layout Notes |
| :--- | :--- | :--- | :--- | :--- |
| **T-T5G** | `127.0 m²` | `25.7 m²` (South L-shape) | Floor 1 (Apt 5) | West bedroom spine (Master → Bed 2 → Bed 3 → Mamad), East Kitchen/Dining/Living (`10.54 m` spine), anchored Guest WC |
| **T-T5I** | `126.4 m²` | `31.0 m²` (South 11.9 m) | Floor 1 (Apt 3) | South-facing Living + Kitchen, dual South windows in Master Bed, Mamad centered between Bed 2 & Bed 3, built-in hallway closet |
| **T-T5C** | `128.3 m²` | `43.7 m²` (West 9.32 m) | Floors 2–4 | Huge West balcony, South entry/dining/kitchen, Master Suite with walk-in dressing area, East Mamad, corner Bed 3 |

---

## 7. Ready-to-Use Continuation Prompts

### Add a New Apartment Blueprint
~~~text
Read GEMINI.md and almogim_3d_walkthrough.html.
I am attaching a new apartment floor plan ([NAME]).
Step 1: Extract all room dimensions, wall coordinates, Mamad position, and window/door openings into a verified table (do NOT edit the HTML yet).
Step 2: Once I confirm the dimensions, add it as a new entry in the APARTMENTS object in almogim_3d_walkthrough.html and add a switcher tab button in the top-left HUD.
~~~

### Fine-Tune a Room or Furniture Layout
~~~text
Read GEMINI.md and almogim_3d_walkthrough.html.
In apartment [T-T5G / T-T5I / T-T5C], update [ROOM NAME] to:
- [e.g., replace the dining table with a 2.20m × 1.00m table]
- [e.g., add a kitchen island of 1.80m × 0.80m and verify at least 1.00m clearance around it]
Keep all existing coordinate conventions and single-file structure intact.
~~~

### Export 3D Model to GLB / Blender
~~~text
Read almogim_3d_walkthrough.html.
Add an "Export .GLB" button to the sidebar using Three.js GLTFExporter (loaded via the existing importmap from three/addons/exporters/GLTFExporter.js) that exports the currently active apartment (archGroup + furnitureGroup) as a downloadable .glb file for Blender or SketchUp.
~~~