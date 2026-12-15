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

## Performance, Capacity & Scaling Limits

The platform runs on Cloudflare's global edge network, separating static brochure delivery from dynamic Worker API and D1/R2 operations (`run_worker_first` in `worker/wrangler.jsonc`).

### Platform Capacity by Tier

| Layer / Traffic Type | Cloudflare **Workers Free (`$0/mo`)** | Cloudflare **Workers Paid (`$5/mo`)** | Architecture Notes |
| :--- | :--- | :--- | :--- |
| **Public Website & Assets** (`/`, `/about`, `/services`, `/products`, `/careers`, CSS, JS, images) | **Unlimited** static requests | **Unlimited** static requests | Served straight from Cloudflare Static Assets CDN (zero Worker quota used) |
| **Dynamic Worker Requests** (`/api/*`, `/uploads/*`, `/portal`, `/portal/*`) | **100,000 requests/day**, `10 ms` CPU time/req, `128 MB` RAM | **10,000,000 requests/mo included** (`+$0.30/M` extra), `30s–5m` CPU | `PBKDF2-SHA256` (`100,000` iterations) runs via WebCrypto BoringSSL (`~0.5 ms` CPU) |
| **Cloudflare D1 Database Reads** | **5,000,000 rows read/day** (`5 GB` storage) | **25,000,000,000 rows read/mo** (`5 GB` included) | Observed D1 queries average `<1 ms`; single-threaded SQLite caps at `~1,000` `1 ms` QPS |
| **Cloudflare D1 Database Writes** | **100,000 rows written/day** | **50,000,000 rows written/mo** | Covers multi-day timesheets, applications, and contact messages |
| **Cloudflare R2 Storage** | **$0 egress**, `10 GB` free allowance | **$0 egress**, pay-as-you-go operations | Files stream cleanly via HMAC-SHA256 signed `/api/files` URLs |

### Known Bottlenecks & Scaling Recommendations

- **Portal Bundle Routing (`run_worker_first`):** `"/portal/*"` currently routes static portal bundles through the Worker script. Adding a negative rule (`"!/portal/assets/*"`) prevents portal JS/CSS downloads from counting against daily Worker invocation caps.
- **Large File Uploads vs. Isolate RAM:** `worker/src/routes/timesheets.ts` enforces a `10 MB` cap per report file and `worker/src/routes/careers.ts` allows resumes up to `50 MB`. Because Worker isolates have `128 MB` RAM, several concurrent `30–50 MB` resume uploads hitting the same isolate could hit memory limits (typical `1–5 MB` resumes scale cleanly).
- **GoDaddy SMTP Throughput:** Outbound email notifications (`smtpout.secureserver.net:465`) depend on GoDaddy Workspace relay/hourly sending caps during mass simultaneous timesheet uploads.
- **Bot / Spam Protection on Public Writes:** Adding **Cloudflare Turnstile** or a Cloudflare **WAF Rate Limiting rule** on `POST /api/messages` and `POST /api/careers/apply` protects Free-tier D1 write and Worker request quotas from automated traffic spikes.

