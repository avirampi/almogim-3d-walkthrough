# Contributing

Thank you for your interest in contributing to **Shmurat Almogim — 3D Architectural Walkthrough & Site Explorer**!

---

## Development Setup

**Prerequisites:**
- **Node.js** `>= 20` and **npm** `>= 10`
- *(Optional)* **GNU Make** if you prefer `make` targets over `npm run`
- *(Optional)* **Python 3.10+** (`pdfplumber`, `pypdfium2`, `numpy`, `Pillow`) only if regenerating `src/data/siteData.ts` from local sales PDFs

```bash
git clone <your-repo-url>
cd project
npm install
npm run dev
```

---

## Workflow & Pull Requests

1. **Branch from `main`** with a descriptive name (`feat/compare-sun-hours`, `fix/t5i-variants`, `docs/modeling-notes`).
2. **Keep architecture boundaries clean:**
   - Pure math/business logic → `src/domain/` (no React, no Three.js)
   - Imperative WebGL / Three.js scene & tools → `src/engine/` (no React inside the 60fps loop)
   - UI components → `src/components/`
   - Apartment definitions & generated inventory → `src/data/`
3. **Never commit developer PDFs** (`blueprints/*.pdf` are git-ignored by design).
4. **Run all quality gates before opening a PR:**
   ```bash
   npm run validate      # typecheck + lint + Vitest + Vite build
   npm run test:e2e      # Playwright browser smoke test
   ```
5. **Commit messages:** keep them concise and imperative (e.g., `Add T-T5I building variants for C11 and C14`, `Fix top-down ground visibility`).

---

## Adding or Editing Apartment Models

Please read [docs/MODELING_GUIDE.md](docs/MODELING_GUIDE.md) before modifying `src/data/apartments/`. Every model edit is automatically checked by Vitest for:
- **Zero same-Y floor Z-fighting overlaps**
- Valid wall opening bounds and non-overlap
- Mirror safety (`mirrorX` + explicit `axisW > 0`) and explicit `balconyDir`
- Balcony-bearing vs. developer air-direction consistency across all 406 units
- Open rooftop terraces on penthouses (`T-P*`)

---

## Reporting Issues

- For bugs, include the URL hash (e.g. `#T-T5G@2B-2-4/topdown` or `#site/B2-10`), browser/OS, and steps to reproduce.
- For feature requests, explain the decision workflow it improves for comparing or evaluating apartments.
