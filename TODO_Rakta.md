# To‑Do List (Start → Finish) — Rakta / Blood‑Link
**Purpose:** A step-by-step execution plan broken into small, IDE-friendly tasks for “vibe coding” (ship continuously, always runnable).  
**Assumption:** You’ll build with the recommended stack: **Next.js + Tailwind + shadcn/ui (frontend)**, **FastAPI + Postgres (backend)**, **Python ML jobs**, **Google Distance Matrix (server-side)**.

---

## Phase 0 — Project Setup (Day 0–1)
### 0.1 Decide baseline conventions (10–20 min)
- [ ] Confirm framework: **Next.js App Router** (recommended)
- [ ] Confirm package manager: `pnpm` (recommended) or `npm`
- [ ] Confirm repo approach: **monorepo** or **two repos**
  - Monorepo recommended: `/web`, `/api`, `/ml`

### 0.2 Create repo + folders (30–60 min)
- [ ] Create repository on GitHub
- [ ] Create folder structure:
  - [ ] `/web` (Next.js frontend)
  - [ ] `/api` (FastAPI backend)
  - [ ] `/ml` (forecast pipeline)
  - [ ] `/docs` (PRD + design docs)
- [ ] Add root `.gitignore`, `README.md`

### 0.3 Frontend scaffold (30–60 min)
- [ ] Create Next.js app with TS + Tailwind:
  - [ ] `npx create-next-app@latest web --ts --tailwind --eslint`
- [ ] Run locally: `pnpm dev` and confirm it loads

### 0.4 shadcn/ui init (15–30 min)
- [ ] `cd web && npx shadcn@latest init`
- [ ] Verify these exist:
  - [ ] `/web/components/ui`
  - [ ] `/web/lib/utils.ts`
- [ ] If `/components/ui` doesn’t exist:
  - [ ] Create it (required for consistent shadcn structure)

### 0.5 Install animation + icons deps (15–30 min)
- [ ] Install required packages in `/web`:
  - [ ] `@splinetool/runtime`, `@splinetool/react-spline`
  - [ ] `framer-motion`
  - [ ] `lucide-react`
  - [ ] `@tabler/icons-react`
  - [ ] `clsx`, `tailwind-merge` (if missing)
- [ ] Add loader CSS to global styles

### 0.6 Backend scaffold (30–60 min)
- [ ] Create FastAPI project in `/api`
- [ ] Add:
  - [ ] `pyproject.toml` (Poetry recommended) OR requirements.txt
  - [ ] `app/main.py` (health endpoint)
- [ ] Run locally and confirm `GET /health` works

### 0.7 Database setup (30–60 min)
- [ ] Provision Postgres (Supabase/Neon/local docker)
- [ ] Store DB connection string in env files:
  - [ ] `/api/.env`
- [ ] Add Alembic migrations setup

---

## Phase 1 — Data Model + API Skeleton (Day 1–3)
### 1.1 Define core tables (small tasks)
- [ ] Districts table
- [ ] Hospitals table (address + lat/lng)
- [ ] Users table (or external auth mapping)
- [ ] InventorySnapshots table (one hospital per date)
- [ ] Forecasts table (district/blood group/day)
- [ ] Alerts table
- [ ] Transfers table
- [ ] DistanceCache table (from,to,eta)

### 1.2 Create migrations (incremental)
- [ ] Migration 1: districts + hospitals
- [ ] Migration 2: inventory_snapshots
- [ ] Migration 3: forecasts + alerts
- [ ] Migration 4: transfers + audit_logs
- [ ] Migration 5: distance_cache

### 1.3 Seed pilot hospitals (Bengaluru + Mangaluru)
- [ ] Add seed script in `/api/scripts/seed.py`
- [ ] Insert hospitals with:
  - [ ] name, district, address
  - [ ] placeholder lat/lng = null initially

### 1.4 Implement minimal API routes (REST)
- [ ] `GET /health`
- [ ] `GET /districts`
- [ ] `GET /hospitals?district=...`
- [ ] `POST /inventory/upload` (CSV)
- [ ] `POST /inventory/manual` (manual form)
- [ ] `GET /inventory/latest?hospital_id=...`
- [ ] `GET /forecasts?district_id=...`
- [ ] `GET /alerts?district_id=...`
- [ ] `POST /transfers`
- [ ] `GET /transfers?hospital_id=...`

### 1.5 Validation rules (must)
- [ ] Inventory snapshot must include all 8 blood groups (or enforce fill missing with 0)
- [ ] Date must be consistent for file
- [ ] Units must be integer >= 0

---

## Phase 2 — Auth + RBAC (Day 3–5)
### 2.1 Pick auth provider
- [ ] Choose **Clerk** (recommended) OR Auth0
- [ ] Implement login in `/web`
- [ ] Protect `/app/*` routes

### 2.2 Backend authorization
- [ ] Accept JWT from frontend
- [ ] Map user → hospital_id
- [ ] Enforce:
  - [ ] hospital admin can only upload/edit their hospital inventory
  - [ ] can view district aggregated data + donor candidates only

### 2.3 Add audit logging
- [ ] Log inventory upload events
- [ ] Log transfer status changes

---

## Phase 3 — Landing Page (Ship the “wow”) (Day 2–6 in parallel)
### 3.1 Implement header + branding
- [ ] Add **transparent Rakta logo** to `/web/public/brand/`
- [ ] Create `BrandLogo` component
- [ ] Wix-style capsule header nav

### 3.2 Integrate 21st.dev components (exact tasks)
- [ ] Copy-paste into `/web/components/ui/`:
  - [ ] `splite.tsx` (SplineScene)
  - [ ] `display-cards.tsx`
  - [ ] `timeline.tsx`
  - [ ] `container-scroll-animation.tsx`
  - [ ] `animated-hero.tsx`
  - [ ] `feature-section-with-hover-effects.tsx`
- [ ] Verify imports compile
- [ ] Add any missing deps

### 3.3 Build landing sections (small chunks)
- [ ] Hero: AnimatedHero (left) + Spline (right)
- [ ] DisplayCards section
- [ ] About split section (Indian hospital imagery)
- [ ] Features hover grid section
- [ ] Timeline “How it works”
- [ ] ContainerScroll “Dashboard preview”
- [ ] Pilot section (Bengaluru + Mangaluru)
- [ ] ABDM-aligned trust block
- [ ] CTA band
- [ ] Contact split section + form (stores lead)
- [ ] Footer

### 3.4 “Animations everywhere” checklist
- [ ] Button hover lift + glow
- [ ] Section scroll reveals (Framer Motion)
- [ ] Reduce motion support

---

## Phase 4 — Dashboard MVP (Day 5–10)
### 4.1 App shell + navigation
- [ ] `/app` layout
- [ ] Sidebar or top tabs
- [ ] Logged-in header with Rakta logo

### 4.2 Pages (build in this order)
**(1) Overview**
- [ ] KPI tiles (animated counters)
- [ ] District risk card
- [ ] Latest alerts preview

**(2) Inventory**
- [ ] CSV upload UI
- [ ] CSV template download button
- [ ] CSV parse preview
- [ ] Manual form fallback
- [ ] “Last updated” timestamp display

**(3) Forecasts**
- [ ] District + blood group filter
- [ ] Chart (Recharts) with animation

**(4) Alerts**
- [ ] Table + severity chips + filters

**(5) Recommendations**
- [ ] Select blood group + units
- [ ] Emergency toggle
- [ ] Donor list UI (ETA placeholders until maps ready)
- [ ] “Create transfer” action

**(6) Transfers**
- [ ] Transfers table
- [ ] Status updates (Requested→Accepted→Dispatched→Received→Closed)

**(7) Settings**
- [ ] Thresholds per blood group
- [ ] Donor minimum units

### 4.3 Data fetching patterns
- [ ] Use TanStack Query for API calls + caching
- [ ] Add loading skeletons for smoothness

---

## Phase 5 — Google Maps Distance/ETA (Day 8–12)
### 5.1 Geocoding hospitals (one-time)
- [ ] Decide: manual lat/lng entry OR geocode addresses via Google Geocoding API
- [ ] Store lat/lng in hospitals table

### 5.2 Distance Matrix service (server-side only)
- [ ] Implement backend endpoint:
  - [ ] `GET /maps/eta?from_hospital_id=...&to_hospital_id=...`
- [ ] Implement caching in `distance_cache`:
  - [ ] TTL 30 days
  - [ ] refresh on cache miss

### 5.3 Recommendation ranking
- [ ] Donor eligibility rules
- [ ] Sort donors by ETA (primary)
- [ ] Cross-district fallback:
  - [ ] show only if Emergency ON OR no in-district donor qualifies
- [ ] Add “Open route in Google Maps” link:
  - [ ] `maps/dir` deep link with origin/destination lat/lng

---

## Phase 6 — Forecasting + Alerts Generation (Day 10–16)
### 6.1 Build ML pipeline (in /ml)
- [ ] Define input dataset format
- [ ] Create baseline model:
  - [ ] simple moving average or XGBoost baseline
- [ ] Output: forecasts table rows for next 7 days
- [ ] Write to Postgres

### 6.2 Scheduling
MVP options:
- [ ] GitHub Actions cron runs daily
OR production:
- [ ] Celery Beat schedule

### 6.3 Alerts logic
- [ ] Generate district shortage risk alerts (72h window)
- [ ] Generate hospital low stock alerts from latest snapshots
- [ ] Store in alerts table

---

## Phase 7 — Polish (Day 16–20)
### 7.1 UX polish checklist
- [ ] Empty states everywhere
- [ ] Friendly error messages on CSV validation
- [ ] Clear success states (uploads, transfers)
- [ ] Consistent icons + spacing

### 7.2 Performance checklist
- [ ] Optimize images (WebP/AVIF)
- [ ] Lazy load heavy components (Spline) + Lottie
- [ ] Reduce bundle size checks

### 7.3 Observability
- [ ] Add Sentry (frontend + backend)
- [ ] Add structured logging in backend
- [ ] Track key metrics: API latency, job failures, map API calls

---

## Phase 8 — Deployment (Day 20+)
### 8.1 Environments
- [ ] Local dev
- [ ] Staging
- [ ] Production

### 8.2 Deploy frontend
- [ ] Deploy `/web` to Vercel
- [ ] Configure env vars (auth keys, API base URL)

### 8.3 Deploy backend + jobs
- [ ] Deploy `/api` to Render/Fly
- [ ] Deploy `/ml` jobs (cron or worker)
- [ ] Set DB connection + secrets

### 8.4 Security hardening
- [ ] Restrict Google API keys
- [ ] Rate limit sensitive endpoints
- [ ] Confirm RBAC enforcement
- [ ] Confirm audit logs

---

# Daily “Vibe Coding” loop (how to not get stuck)
Use this cycle every session:
1. [ ] Pick **one screen** or **one endpoint**
2. [ ] Make it compile/run
3. [ ] Add one animation polish
4. [ ] Commit with a clear message
5. [ ] Move to the next smallest piece

---

# Concrete build order (best path to success)
If you want the smoothest success path, do exactly:
1) Landing page hero (AnimatedHero + Logo)  
2) Add Spline on the right (lazy-loaded)  
3) Build Dashboard shell + Inventory upload  
4) Add Recommendation UI (ETA placeholders)  
5) Add backend inventory endpoints + DB  
6) Add Google ETA caching + ranking  
7) Add forecasting job writing results  
8) Add alerts + transfers tracking  
9) Polish + deploy

---

## Final 3 questions (so this To‑Do becomes 100% specific)
1) Are you using **Next.js**](#)
