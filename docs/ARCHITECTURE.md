# Architecture Guide

This document explains the high-level design, module boundaries, coordinate conventions, and rendering pipeline of **Shmurat Almogim — 3D Architectural Walkthrough & Site Explorer**.

---

## 1. Layered Module Boundaries

The application is intentionally split into **four decoupled layers** so pure math and data rules stay fast to test, WebGL stays at 60 fps outside React reconciliation, and UI components remain declarative.

```mermaid
flowchart TB
  subgraph Components["1. React 19 UI Layer (src/components/)"]
    App["App.tsx\nURL hash routing · state coordinator"]
    Site["SiteExplorer · UnitDetailsPanel"]
    Apt["ApartmentHeader · ApartmentSidebar"]
    Shared["SunPanel · CompareDrawer · CompassHud · ModeHint"]
  end

  subgraph Domain["2. Pure TypeScript Domain (src/domain/)"]
    Solar["solar.ts\nHaifa almanac · Asia/Jerusalem DST"]
    Orient["orientation.ts\nresolveUnitKey · balconyBearing · facadeDistance"]
    Explorer["explorer.ts\nfilter · sort · group · compare shortlist"]
  end

  subgraph Engine["3. Imperative 3D Engine (src/engine/)"]
    WE["WalkthroughEngine.ts\nScene · Cameras · Controls · rAF loop · Click tools"]
    Build["builders.ts & textures.ts\nProcedural PBR & mirror-safe builders"]
    Site3D["siteBuilder.ts\n15-building massing & procedural plot fallback"]
    Sun3D["sunContext.ts\nNeighbouring buildings & 10-min raycast sun hours"]
    UL["underlayStore.ts\nLazy pdf.js rasterizer · IndexedDB"]
  end

  subgraph Data["4. Typed Static Data (src/data/)"]
    Apts["apartments/types{3,4,5,6}.ts\n20 procedural apartment definitions"]
    SiteData["siteData.ts\n406 units · 15 building polygons · SITE_MAP"]
  end

  Components --> Domain
  App <-->|imperative commands & EngineSnapshot| WE
  Engine --> Domain
  Engine --> Data
```

### Why keep Three.js outside React?
- **60 fps animation loop:** Camera damping, WASD first-person movement, compass dial rotation, and screen-space label projection run inside `WalkthroughEngine.animate()` without triggering React re-renders.
- **Deterministic lifecycle:** `WalkthroughEngine.dispose()` cleans up geometries, materials, canvas textures, event listeners, and the `WebGLRenderer` on unmount (safe under React 19 `StrictMode`).
- **One-way UI sync:** React calls imperative methods on `WalkthroughEngine` (`openApartment`, `setCamMode`, `setSunHour`, etc.) and receives immutable `EngineSnapshot` updates only when discrete state changes.

---

## 2. Coordinate System & Transforms

All 3D geometry is authored in **real-world meters** (`1 Three.js unit = 1 m`):

| Axis | Meaning | Notes |
| :--- | :--- | :--- |
| `+X` | East | Right on plan |
| `+Y` | Up | Ceiling height `CEILING_H = 2.75 m` |
| `-Z` | Plan-Up (North when `northDeg = 0`) | Plan `yp` maps via `pz(yp) = -yp` |

### Per-Apartment Transforms (`mirrorX`, `axisW`, `northDeg`)
The same apartment floor plan frequently appears rotated or mirrored in different buildings. Rather than duplicating geometry:

1. **`mirrorX` + `axisW`:** reflects authored `x` across `x = axisW / 2` via `b.px(x) = xf.mirrorX ? xf.axisW - x : x`, flips door swings & Y-rotations via `b.ry(r) = xf.mirrorX ? -r : r`, and swaps bed `'east' ↔ 'west'`.
2. **`northDeg`:** true North measured in degrees **clockwise** from plan-up (`-Z`):
   - **Plan → True compass bearing:** `trueBearing = (planAngle - northDeg) mod 360` (`computeBalconyBearing`)
   - **True compass bearing → Plan angle:** `planAngle = az + northDeg` (`sunDirectionVec`)
   - **North-up Site → Plan frame:** `ctxGroup.rotation.y = -degToRad(northDeg)` (`SunContextController`)
   - **Top-Down camera:** orthographic camera nudged opposite true North so screen-up is always true North.

All four transformations are verified against each other to `< 1e-9` across every `northDeg ∈ {0, 90, 180, 270}` in [src/__tests__/orientation.test.ts](../src/__tests__/orientation.test.ts).

---

## 3. Solar Simulation & Neighbour Shading

- **Almanac:** `sunPosition(dateISO, hour)` computes solar altitude and azimuth for Haifa (`32.785° N, 34.985° E`) from J2000.0 days, solar anomaly/longitude, obliquity, and local hour angle (`≈ 0.3°` accuracy).
- **DST handling:** `tzOffsetMs(dateISO)` queries `Intl.DateTimeFormat` for `Asia/Jerusalem` (`+2 h` IST winter, `+3 h` IDT summer) and caches per date.
- **Neighbour massing (`SunContextController`):**
  - Resolves the opened unit (or first exact/building unit linked to the active model key).
  - Extrudes the other 14 buildings at full height (`3.15 m / floor`) and the unit's own building only below the apartment floor.
  - Shifts the site vertically by `-(floor - baseFloor) * 3.15 m` and rotates by `-northDeg`.
- **Direct-sun hours:** casts rays every 10 minutes (`04:00`–`21:00`) from the balcony and living-room centers at `y = 1.0 m` against walls, ceilings, and neighbouring buildings (ignoring transparent glass), producing the daily bar and `21 Dec` / `20 Mar` / `21 Jun` table.

---

## 4. Public Demo & Lazy Assets

- **Procedural Site Map Fallback:** `SiteMassingController` renders an immediate procedural canvas ground texture (metric grid, Plot 211/214/215 zones, building plinth shadows). If the local sales site-map PDF is available in `blueprints/site/`, it upgrades the texture asynchronously via lazy-loaded `pdfjs-dist`.
- **Blueprint Overlay:** `pdfjs-dist` and its worker are code-split out of the initial bundle and only loaded if a PDF is opened. User-uploaded PDFs/images and their 4-click similarity alignments persist locally in IndexedDB (`almogim-walkthrough` / `underlays`).
