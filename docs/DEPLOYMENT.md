# Deployment Guide

This project builds to a static single-page bundle (`dist/`) with relative asset paths (`base: './'` in `vite.config.ts`), so it can be hosted from any root domain, Cloudflare Pages, or GitHub Pages project subpath without extra configuration.

---

## 1. Private Reviewer Deployment: Cloudflare Pages + Zero Trust Access (Recommended)

Use this setup when you want **invite-only, user-based access** where you explicitly grant or revoke login permissions per reviewer email (free for up to 50 users, zero auth code in the app, entire site protected at the edge before HTML/JS loads).

1. **Connect GitHub to Cloudflare Pages:**
   - Open **Cloudflare Dashboard → Workers & Pages → `almogim-3d-walkthrough` → Settings → Builds & deployments → Connect to Git**.
   - Select `avirampi/almogim-3d-walkthrough`, branch `main`.
   - Set **Build command:** `npm run build`, **Build output directory:** `dist`, and environment variable `NODE_VERSION=22`.
   - Every push to `main` deploys to `https://almogim-3d-walkthrough.pages.dev`.
2. **Enable Cloudflare Zero Trust (one-time, Free plan):**
   - Visit `https://one.dash.cloudflare.com/`, choose a team name, and select the **Free** plan (\$0/month, up to 50 users).
3. **Create a Reusable Access Policy & Protect the App:**
   - In **Zero Trust → Access → Policies**, create a reusable **Allow** policy listing your email + authorized reviewer emails (or `@company.com` domain).
   - In **Zero Trust → Access → Applications → Add an application → Self-hosted**:
     - Domain: `almogim-3d-walkthrough.pages.dev` (and optionally `*.almogim-3d-walkthrough.pages.dev` to gate preview deployments too).
     - Attach the reusable Allow policy.
     - Authentication: **One-time PIN** (no password setup needed for reviewers; optionally add Google/GitHub).
4. **Manage Reviewer Permissions Anytime:**
   - Add or remove reviewer emails in the reusable policy — changes take effect immediately, and **Zero Trust → Logs → Access** shows who signed in.

---

## 1b. User Accounts & Cross-Device Sync (Supabase)

The app signs users in with an emailed one-time link (Supabase Auth) and syncs their personal state
(wishlist, taken marks, budget, compare, filters, list view, language) to `public.user_state`.
Config lives in `src/config/cloud.ts` (public URL + publishable key; override with `VITE_SUPABASE_URL` /
`VITE_SUPABASE_ANON_KEY`). With no config the app runs in guest mode, exactly as before.

One-time setup in the Supabase dashboard:
1. **SQL Editor:** run `supabase/schema.sql` (`app_users` approval list + `user_state`, with row-level security), then
   make yourself admin: `update public.app_users set approved = true, is_admin = true where email = '<your email>';`
   (sign in once first so your row exists). New sign-ups see "Waiting for approval" until an admin approves them
   in the app (account menu → Manage users).
2. **Authentication → URL Configuration:** set Site URL to the main deployment and add every deployment
   (`https://almogim-3d-walkthrough.pages.dev/**`, `https://*.almogim-3d-walkthrough.pages.dev/**`,
   the GitHub Pages URL, `http://localhost:5173/**`) to Redirect URLs.
3. Optional: Authentication → Emails → set up custom SMTP; the built-in sender is limited to a few emails per hour.

---

## 2. Public Portfolio Demo: GitHub Pages (Automated via CI)

The repository includes [.github/workflows/ci.yml](../.github/workflows/ci.yml), which tests, builds, and deploys `dist/` automatically on every push to `main`.

### One-Time Repository Setup
1. Push the repository to GitHub (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or trigger the workflow manually via **Actions → CI & GitHub Pages Deploy → Run workflow**).
5. Your live URL will appear in the workflow summary (typically `https://<username>.github.io/<repo-name>/`).

---

## 3. Vercel / Netlify

Both platforms detect Vite automatically:

| Setting | Value |
| :--- | :--- |
| **Build command** | `npm run build` |
| **Output directory** | `dist` |
| **Node version** | `20` or `22` |

---

## 4. Local Production Preview

```bash
npm run build
npm run preview
# Open http://localhost:4173/
```

---

## 5. Local Blueprint PDFs vs. Public Demo

- `blueprints/*.pdf` and `blueprints/site/*.pdf` are git-ignored so copyrighted developer sales PDFs are never committed to a public repository.
- In public deployments, the **3D Site Explorer** automatically uses its procedural plot & metric-grid ground texture, and the **Blueprint Overlay** prompts users to upload any local PDF or image directly in the browser (stored only in their browser's IndexedDB).
- For private local use with your downloaded PDFs, place them in `blueprints/` and run `npm run dev` (Vite serves local files cleanly from the project root).
