# Changelog

All notable changes to this project are documented in this file.

## [2.0.0] — 2026-12-04

### Added
- **Production Architecture:** migrated from a single-file `index.html` into a modular **Vite 6 + TypeScript (strict) + React 19 + Tailwind CSS v4 + Three.js** codebase (`src/domain/`, `src/engine/`, `src/data/`, `src/components/`) with zero CDN dependencies.
- **Side-by-Side Apartment Compare Drawer:** shortlist up to 4 units (`localStorage`-persisted), compare rooms, areas, outdoor space, storage, air directions, balcony facing, and price/m², and launch 3D/Plan views directly.
- **Site Sunlight Simulator:** collapsible Haifa sun & season slider directly inside the 3D Site Explorer.
- **Public Demo Fallbacks:** procedural metric-grid & plot-zone ground texture when git-ignored sales PDFs aren't hosted, plus graceful local upload prompt in Blueprint Overlay.
- **Testing & Quality Gates:** Vitest suite (`solar`, `orientation`, live 20-model 3D geometry & zero-Z-fighting audit, 406-unit inventory), Playwright headless Chromium WebGL E2E smoke test, ESLint 9, Prettier, `Makefile`, and GitHub Actions CI/CD deploying to GitHub Pages.
- **Documentation Suite:** `docs/` (`ARCHITECTURE.md`, `MODELING_GUIDE.md`, `TESTING.md`, `DEPLOYMENT.md`), `CONTRIBUTING.md`, `LICENSE`, and GitHub issue/PR templates.

### Fixed
- **Solar & Neighbouring-Building 180° Orientation Bug:** fixed sign inversion in `sunDirectionVec` (`az + northDeg`) and `ctxGroup` rotation (`-northDeg`) affecting 25 model variants / 72 units with `northDeg` 90° or 270°.
- **Sunrise/Sunset Rounding Bug:** fixed `fmtHM()` 1-hour wrap bug when minutes rounded to `:60`.
- **Z-Fighting Floor Overlaps:** eliminated all 17 same-Y overlapping floor rectangles across 7 apartment models; added explicit `balconyDir` and `axisW` to `T-T5I`.
- **Penthouse Roof Shading:** removed the ceiling slab over `T-P6D`'s open pool terrace so direct-sun raycasting is accurate.
- **Lifecycle & Input Hygiene:** restored ground plane in Top-Down mode, cancelled pending sun-hours timers when entering Site mode, added `doc.destroy()` in site-map PDF loader, and cleared walk-mode keys on window `blur`.

---

## [1.0.0] — 2026-12-03

- Initial single-file Three.js architectural walkthrough featuring all 20 apartment types (3–6.5 rooms), 406-unit Site & Units Explorer across 15 buildings, orthographic Top-Down blueprint overlay with 4-click IndexedDB alignment, and real Haifa solar & neighbour-shading simulation.
