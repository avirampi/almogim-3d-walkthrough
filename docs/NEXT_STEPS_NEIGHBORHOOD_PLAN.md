# Next-Step Roadmap: Surrounding Neot Navon Buildings & Land Ownership Modeling

This document captures our saved project context and exact next steps after completing the realistic 3D exterior architecture of all 15 **Shmurat Almogim** buildings (`Plots 211, 214, 215`).

## Current Completed State
- **Shmurat Almogim 15-Building Realized Exteriors** (`src/engine/buildingExteriorBuilder.ts`, `src/engine/siteBuilder.ts`):
  - Limestone & charcoal-slate facade textures with narrow vertical dark-aluminum windows on solid walls.
  - Real 3D protruding white balcony slabs, warm teak/wood balcony decks & soffits, translucent glass railings + handrails, recessed dark sliding doors, and balcony planters along every unit's true balcony orientation.
  - Stepped-back dark charcoal top penthouse floors, rooftop turquoise plunge pools, white concrete portal/pergola crowns (`A1`/`A7`), elevator overruns, and solar arrays.
  - Immediate landscaping (`src/engine/siteEnvironment.ts`): Plot 211 circular lawn, winding N–S promenade + red bike lane, SW radial shade-sail playground park, 240+ instanced Mediterranean trees, distant Mediterranean Sea (West) & Mount Carmel ridge (East), and toggleable matte-white schematic neighboring massing.
- **Verified Land-Ownership & Constructor Directory** (`src/data/neighborhoodData.ts`, `src/components/NeighborhoodModal.tsx`).

---

## Verified Surrounding Constructors — Neot Navon (`Plan 304-0086512` / `חפ/2096ב/1` · Tender `חי/292/2021`)

| Priority | Constructor / Land Owner | Project Name | Plots / Complex | Units & Planned Heights | Action Needed in Next Step |
| --- | --- | --- | --- | --- | --- |
| **P1 (Immediate North & Adjacent)** | **Sela Binui + Issta Real Estate + Barel** | *Sea & Sun* | Tender `חי/292/2021` · Complex ב׳ · **Plots 209, 210, 212, 213, 221** | ~923–1,000 units + 1,700 m² retail · 8–10 fl boutique + 18–20 fl towers | Pull exact municipal building permit / Taba `304-0086512` building footprints & floor heights for Plots `210, 212, 213` directly north/adjacent to `A1/B6/B12/A7`. |
| **P2 (Neighboring Corridor)** | **Eshel HaYarden** | *Sea & Cloud Residence* | Tender `חי/292/2021` · Complex ד׳ · **Plots 207, 208** (+ adj.) | ~786 units (356 in Complex ד׳) · towers up to **23 fl** + 3–9 fl boutique + commercial | Extract exact plot coordinates & tower locations to evaluate sea/north view corridors. |
| **P3 (North-West Sector)** | **Y.A. Alon Construction** | Complex ג׳ | Tender `חי/292/2021` · Complex ג׳ · **Plots 204, 206** | 363 units · ~8 fl fabric + 20–23 fl towers | Map exact building envelopes from `304-0086512` / Haifa GIS (`gis.haifa.muni.il`). |
| **P4 (Adjacent Sectors)** | **Shoval Group** | *Shoval Touch · Neot Navon* | 14 buildings | 401 units · 2 towers (**22 fl**) + 12 boutique (8–9 fl) | Identify exact plot numbers & relative bearing from Plots 211/214/215. |
| **P5 (West Sea-Line)** | **WZN Development** | *Neot Yam* | Western edge near Highway 4 | 159 units · 5 towers & boutique + commercial avenue | Confirm exact heights west of `B2`/`A1` to refine sunset/sea sightline analysis. |
| **Public / Open Space** | **Yefe Nof (Haifa Municipality)** | Roads, Parks, Schools, Clinics | ~748 dunams across `304-0086512` | SW Park (playground + fitness), N–S promenade, schools & health clinic | Keep SW Park & N–S green spine protected as permanent open view zones. |

---

## Next Phase Implementation Plan (When Ready)
1. **Fetch Exact Plot Footprints & Approved Building Heights** from Haifa Municipality GIS / MavAt (`mavat.iplan.gov.il`, Plan `304-0086512` / `חפ/2096ב/1`) and developer permit filings for Plots `204–221`.
2. **Replace Schematic White Massing (`NEIGHBOR_CONTEXT_BLOCKS`)** in `src/data/neighborhoodData.ts` with exact polygon footprints, true floor counts, developer attribution, and clickable 3D neighbor labels (hover/click a neighbor building to see developer, project name, plot #, and height).
3. **Integrate Neighboring Towers into View & Sunlight Calculators**:
   - Feed verified neighboring polygons into `src/domain/viewAnalysis.ts` (`analyzeUnitView`) and `src/engine/sunContext.ts` (`SunContextController`) so balcony obstruction distances and direct sun-hour simulations account for future adjacent towers (especially North of `A1`/`B6`/`B12`/`A7` and West of `A1`/`B2`).
4. **Optional Toggleable View Modes**: Allow users to compare **"Today (Almogim Only)"** vs. **"Full Built-Out Neot Navon (with Neighbor Towers)"** directly in the 3D scene and in the Match Score.
