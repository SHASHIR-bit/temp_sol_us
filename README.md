# Solvency Inc. — Full-Stack Web Platform

Unified corporate website, employee/admin operations portal, and REST API backend for Solvency, Inc.

## Project Structure

```
.
├── frontend-website/     # Public corporate website (React + Vite, dev port 3000)
├── client/               # Employee & Admin operations portal (React + Vite, dev port 5173)
├── server/               # Express REST API + Supabase/local persistence + email service (port 5000)
│   ├── config/           # Supabase client, database adapter, storage adapter, local dev fallback
│   ├── controllers/      # Route handlers (auth, employees, timesheets, holidays, admin, careers, messages)
│   ├── middleware/       # JWT verification, RBAC guards, Multer memory upload rules
│   ├── models/           # Domain model bindings
│   ├── routes/           # Express API route definitions
│   └── utils/            # Date helpers, email templates, platform settings helper, seed utility
├── package.json          # Root production build & start scripts
└── render.yaml           # Render deployment configuration
```

## Tech Stack

- **Public Website (`frontend-website`):** React 19, Vite, React Router, Axios
- **Operations Portal (`client`):** React 19, Vite, React Router, Chart.js, React Big Calendar, SheetJS (`xlsx`), Axios
- **Backend (`server`):** Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Helmet, CORS, Supabase (`@supabase/supabase-js`), Nodemailer / Resend / Brevo

## Local Development Setup

1. **Configure server environment variables:**
   ```bash
   cp server/.env.example server/.env
   ```
   Update `server/.env` with your `JWT_SECRET` and (optionally) `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and email provider credentials.

2. **Install dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix frontend-website install
   npm --prefix client install
   ```

3. **Seed initial accounts (optional):**
   Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (and optional `SEED_EMPLOYEE_*` values) in `server/.env`, then run:
   ```bash
   npm --prefix server run seed
   ```

4. **Run all three services locally:**
   - **Backend API (`:5000`):** `npm --prefix server start` (or `npm --prefix server run dev`)
   - **Public Website (`:3000`):** `npm --prefix frontend-website run dev`
   - **Operations Portal (`:5173`):** `npm --prefix client run dev`

## Production Build & Deployment

The root `package.json` and `render.yaml` build both React frontends and serve them from the Express backend (`/` for `frontend-website`, `/portal` for `client`, and `/api` for backend endpoints):

```bash
npm run build
npm start
```

### Required Production Environment Variables

Configure these in your hosting environment (never commit secrets):
- `NODE_ENV=production`
- `JWT_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_STORAGE_BUCKET` (defaults to `solvency-uploads`)
- `RESEND_API_KEY` or `BREVO_API_KEY` (for transactional emails)
- `TIMESHEET_EMAIL_FROM`, `TIMESHEET_EMAIL_TO`
