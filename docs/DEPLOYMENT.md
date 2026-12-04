# Deployment Guide

This project builds to a static single-page bundle (`dist/`) with relative asset paths (`base: './'` in `vite.config.ts`), so it can be hosted from any root domain or GitHub Pages project subpath without extra configuration.

---

## 1. GitHub Pages (Recommended — Automated via CI)

The repository includes [.github/workflows/ci.yml](../.github/workflows/ci.yml), which tests, builds, and deploys `dist/` automatically on every push to `main`.

### One-Time Repository Setup
1. Push the repository to GitHub (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or trigger the workflow manually via **Actions → CI & GitHub Pages Deploy → Run workflow**).
5. Your live URL will appear in the workflow summary (typically `https://<username>.github.io/<repo-name>/`).

---

## 2. Vercel / Netlify

Both platforms detect Vite automatically:

| Setting | Value |
| :--- | :--- |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |
| **Node version** | `20` or `22` |

---

## 3. Local Production Preview

```bash
npm run build
npm run preview
# Open http://localhost:4173/
```

---

## 4. Local Blueprint PDFs vs. Public Demo

- `blueprints/*.pdf` and `blueprints/site/*.pdf` are git-ignored so copyrighted developer sales PDFs are never committed to a public repository.
- In public deployments, the **3D Site Explorer** automatically uses its procedural plot & metric-grid ground texture, and the **Blueprint Overlay** prompts users to upload any local PDF or image directly in the browser (stored only in their browser's IndexedDB).
- For private local use with your downloaded PDFs, place them in `blueprints/` and run `npm run dev` (Vite serves local files cleanly from the project root).
