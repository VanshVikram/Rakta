# Absolute Best Tech Stack — Rakta / Blood‑Link (Landing + Dashboard + ML + Maps)
**Date:** 2026-03-20  
**Goal:** Smooth, modern, scalable stack for (1) highly animated marketing site + dashboard, (2) inventory ingest (CSV/manual), (3) district-level forecasting (Python), (4) Google driving distance/ETA, (5) production-grade auth, logging, and observability.  
**Bias:** “Best overall” for your use-case, not the simplest toy setup.

---

## 1) Recommended Architecture (Best overall)
A single platform with **two logical workloads**:
1) **Web app** (landing + dashboard) — fast UI + heavy animations  
2) **Backend API + ML services** — secure, reliable, scalable

### High-level diagram (conceptual)
- **Frontend (Next.js)** → calls → **Backend API (FastAPI)** → DB (Postgres)
- **ML pipeline (Python)** → scheduled jobs → writes forecasts to DB
- **Google Maps Distance Matrix** (server-side) → cached in DB

---

## 2) Frontend (Best choice)
### ✅ Next.js 15+ (App Router) + TypeScript + Tailwind + shadcn/ui
**Why this is best**
- Perfect fit for shadcn structure (`/components/ui`)
- Landing + dashboard in one app (routing, layouts, metadata)
- Great performance tooling (image optimization, caching, SSR/SSG)
- Supports your heavy animation stack cleanly

**Core frontend dependencies**
- UI: `shadcn/ui` (Radix primitives)
- Styling: `tailwindcss`, `tailwind-merge`, `clsx`
- Animations: `framer-motion`, `lottie-react`, `@splinetool/react-spline`
- Icons: `lucide-react`, `@tabler/icons-react`
- Charts: `recharts` (or `chart.js` + `react-chartjs-2`)
- Forms: `react-hook-form` + `zod` + `@hookform/resolvers`
- Data fetching: `@tanstack/react-query` (excellent for dashboards)

**Why not Vite as primary?**
You *can* use Vite, but Next.js is “best overall” here because you have:
- a marketing site
- an authenticated dashboard
- SEO needs
- a lot of media and performance constraints

Next helps you ship a smoother product.

---

## 3) Backend API (Best choice)
### ✅ FastAPI (Python) + Pydantic + SQLAlchemy
**Why best**
- You already have ML in Python → fewer moving parts
- FastAPI is fast, typed, and production-friendly
- Easy background tasks, integration with schedulers, great docs

**Backend responsibilities**
- Auth/session verification (via external auth provider)
- Hospital/admin CRUD + inventory ingest
- Forecast retrieval endpoints
- Alerts generation endpoints
- Transfer requests workflow
- Google Maps ETA service + caching
- Audit logs

**API style**
- REST (best for speed + dashboards)
- Optional: OpenAPI auto docs from FastAPI

---

## 4) Database (Best choice)
### ✅ PostgreSQL (managed)
**Why best**
- Relational data fits perfectly: hospitals, snapshots, forecasts, transfers, audit logs
- Supports indexing and time-series style queries
- Works well with caching tables for distances

**Recommended DB host**
- **Supabase Postgres** (easiest) OR
- **Neon** (great serverless Postgres) OR
- **AWS RDS** (enterprise)

---

## 5) Caching / Queue / Background jobs (Best choice)
You will need background jobs for:
- forecast generation
- distance cache refresh
- alert generation

### ✅ Best “serious” setup
- **Redis** for caching + queues
- **Celery** (Python) for background workers
- **Celery Beat** for scheduled tasks

**Why best**
- Industry standard for Python job processing
- Scales from 1 worker → many workers
- Robust retries and failure handling

### MVP-simpler fallback (still good)
- Use **Cron** (GitHub Actions schedule or server cron) to trigger forecasting script
- Cache distance in Postgres only (no Redis)
This is simpler but less robust than Celery+Redis.

---

## 6) ML Forecasting stack (Best choice)
### ✅ Python forecasting service + scheduled batch inference
**Modeling approach (practical)**
- Start with baseline:
  - XGBoost / LightGBM or sklearn models with time features
  - Evaluate MAPE/MAE
- Later upgrades:
  - Prophet-style seasonality models
  - Spatiotemporal models when you have enough districts/hospitals

**ML tools**
- Data: `pandas`, `numpy`
- Modeling: `scikit-learn`, `xgboost` (or lightgbm)
- Tracking (optional but best): `mlflow`
- Packaging: `poetry` (or pip-tools)

**Output storage**
- Write forecasts into Postgres table `forecasts`
- Dashboard reads forecasts directly via API

---

## 7) Authentication (Best choice)
### ✅ Auth provider: Clerk OR Auth0 (recommended: Clerk for speed)
**Why best**
- Secure, production-ready auth with minimal work
- Role-based access (HospitalAdmin/SystemAdmin)
- Easy sessions and protected routes in Next.js

**RBAC**
- `HospitalAdmin` tied to a `hospital_id`
- API checks claims and hospital scope

**Alternative**
- NextAuth (self-managed) can work, but Clerk/Auth0 is usually smoother.

---

## 8) Google Maps (Driving distance/ETA) + map UI (Best choice)
### 8.1 Distance/ETA (server-side)
✅ **Google Maps Distance Matrix API**
- Do not call directly from the browser with an unrestricted key.
- Backend endpoint: `/api/maps/eta?from=h1&to=h2`
- Cache in Postgres:
  - `distance_meters`
  - `duration_seconds`
  - `last_fetched_at`
  - TTL: 30 days

### 8.2 Map rendering in dashboard
Best options:

**Option A (best dev experience + nice UI): Mapbox**
- UI: Mapbox GL JS (fast, beautiful, customizable)
- But distance still from Google (or Mapbox directions if you switch)

**Option B (best “Google consistency”): Google Maps JS SDK**
- Use `@react-google-maps/api`
- Works well, but Mapbox often feels smoother for custom styling

**Recommendation**
- **Google for ETA** (Distance Matrix)
- **Mapbox for map UI** (cleaner, more flexible)
This combo is extremely common and smooth.

If you want *all Google*, use Google Maps JS SDK too.

---

## 9) “Other links opening tools” (what you meant + best picks)
Assuming you want:
- open hospital location in Google Maps
- open a route link
- open mail/phone quick actions
- open dashboards/exports

### Best UX patterns
- **Deep links**
  - `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`
  - `https://www.google.com/maps/dir/?api=1&origin=<lat,lng>&destination=<lat,lng>&travelmode=driving`
- “Copy to clipboard” utilities
- CSV template download link
- Export transfers as CSV

### Tech libs
- `navigator.clipboard` (native)
- `file-saver` (optional)
- `papaparse` (CSV parse in browser) + server validation

---

## 10) Observability + Logs (Best choice)
You’ll want visibility because ML + APIs + jobs can fail quietly.

### Best picks
- **Sentry** (frontend + backend error monitoring)
- **OpenTelemetry** (optional advanced)
- **Structured logging** in backend (JSON logs)

**Metrics**
- API latency
- job failures
- forecast generation time
- distance matrix call counts

---

## 11) DevOps / Deployment (Best choice)
### Frontend hosting
✅ **Vercel** (best for Next.js)
- Automatic deployments
- Great caching, previews, performance

### Backend hosting
✅ **Render** or **Fly.io** (fast to ship)
- Render: easiest managed deployment
- Fly: more control, great performance

### Workers (Celery) + Redis
- Render/Fly support both
- Or host Redis with Upstash

### Database
- Supabase / Neon (recommended)

### Secrets
- Store in Vercel + backend host secret manager
- Never expose Google API key unrestricted

---

## 12) The “Best Stack” Summary (final recommendation)
### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **Framer Motion + Lottie + Spline**
- **TanStack Query**
- **Recharts**
- **React Hook Form + Zod**

### Backend
- **FastAPI (Python)**
- **SQLAlchemy + Alembic**
- **Postgres**
- **Redis + Celery + Celery Beat** (jobs)

### ML
- **pandas + scikit-learn + xgboost**
- **MLflow (optional)**
- Scheduled inference writes to Postgres

### Maps
- **Google Distance Matrix API (server-side + cache)**
- **Map UI:** Mapbox GL (recommended) OR Google Maps JS SDK

### Observability
- **Sentry** (frontend + backend)
- structured logs

### Deployment
- **Vercel** (frontend)
- **Render/Fly.io** (backend + worker)
- **Supabase/Neon** (Postgres)
- **Upstash** (Redis) if needed

---

## 13) MVP vs Production (what to do first)
### MVP (fastest while still clean)
- Next.js + shadcn + Tailwind + your 21st.dev components
- FastAPI + Postgres
- Google Distance Matrix + Postgres caching
- Cron (GitHub Actions schedule) for forecasting
- Sentry enabled

### Production-ready upgrade
- Add Redis + Celery for forecasting and scheduled tasks
- Add better monitoring + alerting for job failures
- Add rate limiting on APIs
- Add role-based access hardening

---

## 14) Key “must-do” security notes
- Google Distance Matrix calls must be **server-side**
- Restrict Google API keys (domain/IP restrictions)
- Ensure hospital admins can only access their hospital scope
- Audit log inventory edits and transfer status changes

---

## Final question (to lock the stack)
Do you want to build this as **Next.js** (recommended) or **React + Vite**?

If you confirm, I can give you:
- exact repo folder structure (frontend + backend + ML)
- environment variable list (Google keys, DB, auth)
- and an install/run guide (`README.md`) for the whole system.