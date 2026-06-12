# PRD v1.0 — Rakta (District-Level Blood Supply Intelligence Web Platform)

**Product:** Rakta (Project) (Platform)  
**Version:** v1.0  
**Date:** 2026-03-20  
**Primary geography (pilot/demo):** Karnataka — Bengaluru district, Mangaluru district  
**Primary users:** Hospital Admins (blood bank/lab/operations)  
**Scope constraints:** Whole blood only (no components), district-level forecasting, hospital-admin-only access

---

## 1) Executive Summary

### 1.1 Problem
In India, blood shortages often occur **not because blood doesn’t exist**, but because the **right blood type is not available at the right hospital at the right time**. Many blood banks operate reactively, which leads to:
- Shortages during emergencies
- Units expiring unused elsewhere
- Poor coordination between facilities

### 1.2 Solution
**Rakta** is a **real-time decentralized blood supply intelligence system** that:
- Tracks inventory (whole blood) across hospitals
- Forecasts **district-level demand** using ML and real-time signals
- Provides early warnings and **distance-aware redistribution recommendations**
- Enables hospital admins to create and track transfer requests

### 1.3 Product Goal
Reduce preventable deaths and wastage by shifting operations from **reactive** to **proactive** district-level planning and coordination.

---

## 2) Objectives & Success Metrics

### 2.1 North Star Metric
- **Monthly reduction in stockout events** per hospital (by blood group, whole blood)

### 2.2 Supporting Metrics
- **Alert action rate:** % alerts leading to an inventory action or transfer request
- **Transfer lead time:** median time from request → received
- **Data freshness:** % hospitals updated in last 24 hours
- (Optional later) **Wastage rate:** expired units / units stocked (requires expiry tracking)

### 2.3 ML Metrics
- District-level forecast accuracy: MAE/MAPE per blood group for 7-day horizon
- (Optional) Risk classification quality: precision/recall for “shortage in next 72 hours”

---

## 3) Users, Roles, Permissions

### 3.1 Roles (MVP)
- **HospitalAdmin**
  - Can upload/edit inventory for their hospital only
  - Can view district-level forecasts and aggregated district insights
  - Can view limited information about other hospitals only for recommendations (name, distance/ETA, available units, last updated)
  - Can create and track transfer requests
- **SystemAdmin** (internal)
  - Manages districts/hospitals registry, user invites, thresholds, API keys

### 3.2 Permission Rules (must)
- HospitalAdmin **must not** modify other hospitals’ inventories.
- HospitalAdmin **may** see other hospitals as donor candidates, but only operational data needed to coordinate transfers.

---

## 4) Scope

### 4.1 In Scope (MVP)
1. Public landing page (marketing + pilot request)
2. Authenticated dashboard web app
3. Inventory management (whole blood only)
4. Data input: **CSV upload (primary)** + **manual form (fallback)**
5. District-level demand forecasting (7-day)
6. Alerts (forecast-based risk + low stock thresholds)
7. Redistribution recommendations with **Google driving distance + ETA**
8. Transfer request creation + status tracking (manual updates)

### 4.2 Out of Scope (MVP)
- Donor onboarding and donation scheduling
- Patient-level data
- Government dashboards
- Logistics/dispatch integration
- Full ABDM production integration (MVP is design-aligned only)
- Payments, insurance, billing

---

## 5) Pilot Geography & Hospital Registry (Seed Data)

> Note: “Even Hospitals” was excluded because it is not a single fixed facility with a stable address. Add later once a specific location is provided.

### 5.1 District: Bengaluru (Bangalore)
1. **CDSIMER** (Dr. Chandramma Dayananda Sagar Institute of Medical Education & Research)  
   Shavige Malleshwara Hills, Kumaraswamy Layout, Bengaluru, Karnataka 560078
2. **Aster CMI Hospital**  
   No. 43/2, New Airport Road, NH 44, Sahakar Nagar, Hebbal, Bengaluru, Karnataka 560092
3. **Manipal Hospital (Old Airport Road)**  
   98, HAL Airport Road, Kodihalli, Bengaluru, Karnataka 560017
4. **Apollo Hospital (Bannerghatta Road)**  
   154/11, Opp. IIM Bangalore, Bannerghatta Road, Bengaluru, Karnataka 560076
5. **Fortis Hospital (Bannerghatta Road)**  
   154/9, Bannerghatta Road, Opp. IIM-B, Bengaluru, Karnataka 560076
6. **Ramaiah Memorial Hospital** (MS Ramaiah Memorial Hospital)  
   MSR Nagar, MSRIT Post, New BEL Road, Bengaluru, Karnataka 560054

### 5.2 District: Mangaluru (Mangalore)
1. **KMC Hospital (Attavar)**  
   Ambedkar Circle, Attavar, Mangaluru, Karnataka 575001
2. **A.J. Hospital & Research Centre**  
   NH-66, Kuntikana, Mangaluru, Karnataka 575004
3. **Yenepoya Specialty Hospital**  
   University Road, Deralakatte, Mangaluru, Karnataka 575018
4. **Indiana Hospital & Heart Institute**  
   Pumpwell Circle, Kankanady, Mangaluru, Karnataka 575002
5. **Mangala Hospital**  
   Kadri Road, Hampankatta, Mangaluru, Karnataka 575001

### 5.3 Hospital Master Data Requirements (must)
Each hospital record must have:
- `hospital_code` (stable slug, e.g., `aster_cmi`)
- `name`
- `district_code` (e.g., `bengaluru`, `mangaluru`)
- `address` (string)
- `lat`, `lng` (stored after geocoding)
- `active` (boolean)

Acceptance criteria: A hospital cannot be activated unless it has valid address + lat/lng.

---

## 6) Product Experiences

## 6.1 Public Landing Page (Unauthenticated)

### Objective
Explain the product and convert interested stakeholders into pilot/demo requests.

### Sections (must-have)
1. Hero: mission + CTA (“Request Pilot”, “View Demo”)
2. Problem statement: shortage/waste due to coordination failure
3. How it works: signals → forecast → alerts → recommendations → transfers
4. Architecture overview (high-level)
5. ABDM-aligned note (do not over-claim compliance/integration)
6. Impact targets (projected)
7. Contact / Request Pilot form

### Landing Page Acceptance Criteria
- Loads under 2 seconds on mobile broadband
- CTA form submissions are persisted (DB) and/or emailed

---

## 6.2 Dashboard Web App (Authenticated)

### Global UI requirements
- Clear color semantics: Green (safe), Yellow (watch), Red (risk)
- “Last updated” timestamps visible for inventory
- Tablet-friendly layout (hospital environments)

### Information Architecture (Routes)
- `/app/overview` — District Overview
- `/app/inventory` — Inventory (CSV upload + manual form)
- `/app/forecasts` — 7-day Forecasts
- `/app/alerts` — Alerts
- `/app/recommendations`     Recommendations (distance/ETA)
- `/app/transfers` — Transfer Requests tracking
- `/app/settings` — Thresholds, profile

---

## 7) Functional Requirements

## 7.1 Blood Groups (fixed list)
Whole blood groups supported:
- A+, A-, B+, B-, O+, O-, AB+, AB-

---

## 7.2 Inventory Management (Whole Blood)

### Data Model (InventorySnapshot)
Each snapshot includes:
- `hospital_id`
- `snapshot_date` (YYYY-MM-DD)
- `created_at`
- `created_by_user_id`
- `units_A_pos`, `units_A_neg`, `units_B_pos`, `units_B_neg`, `units_O_pos`, `units_O_neg`, `units_AB_pos`, `units_AB_neg` (non-negative integers)

### Snapshot Rules (MVP)
- One snapshot per hospital per date.
- If a snapshot exists for same date:
  - overwrite (latest wins)
  - log overwrite event in audit log

---

## 7.3 Data Input: CSV Upload (Primary)

### Upload Contract
- **One file per hospital per day**
- Logged-in admin’s hospital is the only target (prevents spoofing)
- Import must be atomic: all 8 rows valid or reject entire import

### CSV Format (long-form)
Columns:
- `date` (YYYY-MM-DD)
- `blood_group` (must be one of the 8)
- `units` (integer ≥ 0)

Rules:
- Must contain all 8 blood groups exactly once
- All rows must have the same `date`

### UX Flow (must)
1. Upload CSV
2. Validate and show preview (diff from existing snapshot)
3. Confirm import
4. Show success state + updated “last updated” timestamp

---

## 7.4 Data Input: Manual Form (Fallback)
- Grid input for 8 blood groups
- Same validation rules as CSV
- Saves snapshot for selected date

---

## 7.5 District-Level Demand Forecasting (7-day)

### Scope
- Forecast generated per **district** per **blood group** for the next 7 days.

### Forecast Output (ForecastRecord)
- `district_id`
- `generated_at`
- Daily predictions for D+1..D+7 per blood group
- (Optional) confidence bounds

### Model Requirements (MVP)
- Must be stable with small datasets (baseline acceptable).
- Later enhancement: incorporate weather, accident trends, population, hospital density.

### Display Requirements
- 7-day forecast chart (filter by blood group)
- “Next 72h risk” summary card

---

## 7.6 Alerts

### Alert Types (MVP)
1. **District shortage risk (next 72h)** per blood group
2. **Hospital low stock** per blood group

### Alert Data Fields
- `type`, `severity`, `district_id`, optional `hospital_id`
- `blood_group`
- `message`
- `created_at`
- `action_link` (e.g., open Recommendations)

### Thresholds (configurable)
- Low stock threshold per blood group (hospital-level)
- Risk thresholds (district-level)

---

## 7.7 Recommendations (Redistribution Intelligence)

### Recommendation Policy (locked decision)
- Default: show donors from **same district**
- Emergency fallback: allow **cross-district** donors only if:
  - the user marks request as **Emergency**, OR
  - no in-district donor hospital qualifies

### Donor Qualification (MVP heuristic)
A hospital can be recommended as donor if:
- It has units above a configurable donor minimum for requested blood group
- It is not projected to have high risk itself (basic check)

### Ranking Factors
1. Eligibility (surplus + not at high risk)
2. **Driving ETA** (Google Distance Matrix)
3. Distance (km)
4. Recency of donor’s last inventory update

### Explanation Requirement
Each recommendation must show a short rationale:
- “Surplus availability + lower projected risk + ETA X minutes”

---

## 7.8 Transfer Requests

### TransferRequest Model
- `request_id`
- `from_hospital_id`, `to_hospital_id`
- `blood_group`, `units_requested`
- `priority`: Normal | Emergency
- `status`: Requested → Accepted → Dispatched → Received → Closed
- Audit timestamps for each status transition

### MVP Behavior
- Manual status updates via dashboard buttons
- Status history visible per request

---

## 8) Google Maps Integration (Driving Mode)

### API
- Google Maps Distance Matrix API, mode = **driving**

### Data Requirements
- Each hospital must have lat/lng (preferably stored after one-time geocoding).

### Caching (must-have)
To control cost/quotas:
- Cache key: `(from_hospital_id, to_hospital_id, mode=driving)`
- Store: `distance_meters`, `duration_seconds`, `last_fetched_at`
- Cache TTL: 30 days (or manual refresh)

### Security Requirements (must)
- API key stored server-side in env vars
- Key restricted in Google Cloud Console
- Do not expose unrestricted key to client

---

## 9) Non-Functional Requirements

### Performance
- Dashboard views load < 3 seconds in typical conditions
- Recommendation distance/ETA returns in < 2 seconds when cached

### Reliability
- CSV imports are atomic (no partial writes)
- Overwrites are tracked in audit logs

### Privacy & Safety
- No patient identifiers or personal medical data stored
- Aggregate operational inventory only

---

## 10) Milestones & Release Plan

### Phase 0 — Prototype (1–2 weeks)
- Landing page + mock dashboard
- Seed hospital registry
- Hardcoded/sample forecasts and alerts

### Phase 1 — MVP (4–8 weeks)
- Auth + inventory (CSV + manual)
- Forecast pipeline (daily)
- Alerts generation
- Recommendations + distance/ETA with caching
- Transfer request workflow

### Phase 2 — Pilot Hardening (8–12 weeks)
- Model upgrades + validation
- Notifications (email/WhatsApp/SMS)
- Better optimization for transfers and fairness constraints

---

## 11) MVP Acceptance Criteria (Definition of Done)
A HospitalAdmin can:
1. Log in
2. Upload daily CSV for their hospital (one file per day)
3. Manually edit inventory as fallback
4. View district overview + last updated timestamps
5. View 7-day district forecast by blood group
6. See alerts for shortage risk and low stock
7. View recommendations with **Google driving distance + ETA**
8. Create and track transfer requests through statuses

SystemAdmin can:
- Manage hospital registry (addresses + lat/lng)
- Configure thresholds (low stock, donor minimum)
- Manage Google API key settings and caching refresh

---

## Appendix A — CSV Template

```csv
date,blood_group,units
YYYY-MM-DD,O+,0
YYYY-MM-DD,O-,0
YYYY-MM-DD,A+,0
YYYY-MM-DD,A-,0
YYYY-MM-DD,B+,0
YYYY-MM-DD,B-,0
YYYY-MM-DD,AB+,0
YYYY-MM-DD,AB-,0
```

**Rules:** 8 rows only, unique blood groups, same date across all rows, non-negative integers.

---

## Appendix B — Naming & IDs (recommended)

- District codes: `bengaluru`, `mangaluru`
- Hospital codes (suggested):  
  `cdsimer`, `aster_cmi`, `manipal_old_airport`, `apollo_bannerghatta`, `fortis_bannerghatta`, `ramaiah_memorial`,  
  `kmc_attavar`, `aj_hospital`, `yenepoya_specialty`, `indiana_heart_institute`, `mangala_hospital`

---

## Appendix C — ABDM Alignment Statement (safe wording for landing page)
“Designed to be ABDM-aligned by adopting interoperable facility/district identifiers, audit logs, and privacy-by-design principles. Production ABDM integration would require official onboarding, compliance, and approved APIs.”
