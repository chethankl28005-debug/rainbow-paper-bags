# Rainbow Paper Bags

Full-stack e-commerce storefront and trade platform for **Rainbow Paper Bags (Est. 2019)** — Founded by **Dhanashekar**.

## Quick Start (Local)

1. Copy `.env.example` to `.env` and set a strong `ADMIN_PASSCODE`.
2. Start the Node server (zero external npm packages required, Node 18+):
   ```bash
   npm start
   ```
3. Open `http://127.0.0.1:4173/`.

## GitHub Integration & Continuous Auto-Deploy Workflow

Connecting this folder to GitHub lets you edit any file (`index.html`, `styles.css`, `data.js`, `app.js`, `features.js`, `images/`), push to GitHub, and automatically redeploy your live site:

1. **Install Git & GitHub CLI (if not installed on Windows):**
   ```powershell
   winget install --id Git.Git -e --source winget
   winget install --id GitHub.cli -e --source winget
   ```
2. **Initialize & Push to Your GitHub Repo:**
   ```powershell
   git init -b main
   git add .
   git commit -m "Initial Rainbow Paper Bags e-commerce release"
   gh auth login
   gh repo create rainbow-paper-bags --public --source=. --remote=origin --push
   ```
   *(Any future update is simply `git add .`, `git commit -m "update page"`, `git push`.)*
3. **CI Verification:** Every push to `main` automatically triggers [ci.yml](.github/workflows/ci.yml) to verify JS syntax (`npm run check`), client leak checks, and server health.

## Production Hosting Options (Auto-Deploys on `git push`)

### Option A — Render (Free Tier, Persistent Node Server, No Credit Card)
- Included [render.yaml](render.yaml) configures the Web Service automatically.
- In Render Dashboard: **New + → Blueprint** (or **Web Service**), connect your `rainbow-paper-bags` GitHub repo, and set `ADMIN_PASSCODE`.
- Pushes to GitHub `main` automatically rebuild and redeploy. *(Free tier sleeps after 15 min idle; upgrade or mount disk for durable `db/` and `uploads/`.)*

### Option B — Vercel (Free Hobby Tier, Global CDN, No Credit Card)
- Included [vercel.json](vercel.json) and [api/index.js](api/index.js) run static assets on Vercel Edge + APIs via serverless functions.
- In Vercel Dashboard: **Add New Project → Import Git Repository**, connect `rainbow-paper-bags`, and set `ADMIN_PASSCODE` in Project Settings → Environment Variables.
- Every branch/PR gets an automatic preview URL, and `main` updates production. *(Note: local JSON DB uses `/tmp` in serverless mode.)*

## Admin Portal Access
- Navigate to `/#admin` or click **Owner Admin Portal** in the footer.
- Set `ADMIN_PASSCODE` in `.env` / host environment settings, or rotate the passcode anytime inside **Admin → Business Settings**.
