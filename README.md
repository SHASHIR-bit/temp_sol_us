# Solvency Inc. — Full-Stack Cloudflare Platform

Unified corporate website, employee/admin operations portal, and serverless edge backend for **Solvency, Inc.** — live in production at **https://www.solvency.us**.

## Production Architecture

| Layer | Technology & Role |
|---|---|
| **Edge Compute & API** | [Cloudflare Workers](https://workers.cloudflare.com/) + Hono (`worker/`) |
| **Database** | Cloudflare D1 (`solvency-db`, relational SQLite) with schema migrations in `worker/migrations/` |
| **Object Storage** | Cloudflare R2 (`solvency-uploads`) served via time-limited HMAC-SHA256 signed `/api/files` links |
| **Public Website** | React 19 + Vite + Bootstrap 5 (`frontend-website/` served at `/`) |
| **Operations Portal** | React 19 + Vite + Chart.js + React Big Calendar + SheetJS (`client/` served at `/portal/*`) |
| **Email Dispatch** | GoDaddy Workspace TLS SMTP (`smtpout.secureserver.net:465` via `cloudflare:sockets`) with Resend/Brevo fallback |
| **CI/CD** | GitHub Actions (`.github/workflows/deploy-cloudflare.yml`) auto-builds, tests, migrates D1, and deploys on `main` |

## Project Structure

```text
.
├── frontend-website/     # Public corporate website & standalone Job Descriptions (dev :3000)
├── client/               # Employee & Admin Operations Portal served under /portal/ (dev :5173)
├── worker/               # Primary Cloudflare Worker API, D1 queries, R2 signed file gateway & SMTP client
│   ├── migrations/       # D1 SQLite migrations (0001_initial.sql, ...)
│   ├── scripts/          # Asset bundler (builds frontend-website + client into worker/dist/)
│   ├── src/              # Hono routes, PBKDF2/JWT auth, D1 mappers, R2 helpers, SMTP client
│   └── tests/            # Vitest + Miniflare (workerd) full-stack D1/R2 integration tests
├── server/               # Optional local Express fallback backed by local JSON DB & disk uploads (dev :5000)
└── .github/workflows/    # GitHub Actions CI/CD pipeline for Cloudflare deployment
```

## Local Development

### Option 1: Full Cloudflare Edge Runtime (Recommended)

1. **Install dependencies:**
   ```bash
   npm --prefix frontend-website install
   npm --prefix client install
   npm --prefix worker install
   ```

2. **Build frontends + Worker & run runtime tests:**
   ```bash
   npm --prefix worker run build
   npm --prefix worker test
   ```

3. **Run local Worker (`wrangler dev` with local D1/R2 simulation):**
   Create `worker/.dev.vars` (never commit secrets) with `JWT_SECRET`, and optionally `EMAIL_USER` / `EMAIL_PASS`:
   ```bash
   cd worker
   npx wrangler d1 migrations apply solvency-db --local
   npx wrangler dev
   ```

### Option 2: Split Vite Dev Servers + Local Express Fallback

1. Copy env template (`cp server/.env.example server/.env`) and set `JWT_SECRET` (uses local JSON DB in `server/data/db.json` and disk uploads in `server/uploads/`).
2. Install dependencies (`npm --prefix server install`) and optionally seed accounts (`npm --prefix server run seed`).
3. Run services:
   - **Backend API (`:5000`):** `npm --prefix server run dev`
   - **Public Website (`:3000`):** `npm --prefix frontend-website run dev`
   - **Operations Portal (`:5173`):** `npm --prefix client run dev`

## Production Deployment & Configuration

Pushes to `main` trigger `.github/workflows/deploy-cloudflare.yml`, or deploy manually from `worker/`:

```bash
npm --prefix worker run build
npm --prefix worker test
cd worker && npx wrangler deploy
```

### Cloudflare Worker Bindings & Secrets (`worker/wrangler.jsonc`)
Non-secret defaults live in `worker/wrangler.jsonc` (`D1 DB`, `R2_BUCKET`, `EMAIL_HOST`, `EMAIL_PORT`, `TIMESHEET_EMAIL_FROM`, `TIMESHEET_EMAIL_TO`, `SAVE_TIMESHEET_FILES_TO_DB`).

Sensitive credentials are stored as encrypted Cloudflare Worker Secrets (`npx wrangler secret put <NAME>`):
- `JWT_SECRET`
- `EMAIL_USER` and `EMAIL_PASS` (GoDaddy SMTP for `timesheets@solvency.us`)
- *(Optional fallback providers)* `RESEND_API_KEY` or `BREVO_API_KEY`
