# PRD (Add‑ons) v0.1 — Rakta “Make it Really Good”
**Date:** 2026-03-22  
**Applies to:** Rakta MVP (whole blood, district forecasting, hospital-admin only)  
**Purpose:** Add a small set of high-impact features to improve real-world usefulness, trust, and demo “wow” without exploding scope.

---

## 1) Goals
### 1.1 Product goals
- Reduce operational friction for inter-hospital coordination.
- Improve decision reliability using freshness + auditability.
- Improve outcomes by reducing wastage and speeding emergency sourcing.

### 1.2 Demo goals
- Make the product feel “real” and operational in under 2 minutes of demo time:
  - risk → recommendation → request → transfer tracking.

---

## 2) Scope (Add-ons)
We will add 6 features grouped as:
- **Operational (Transfers)**
- **Trust (Audit + Verification + Freshness)**
- **Efficiency (Expiry/Wastage)**
- **Engagement (WhatsApp share)**
- **UX (Map preview)**

---

## 3) Feature Requirements

## 3.1 Data Freshness Badges + Stale Warnings (P0)
### Problem
Recommendations can be wrong if donor inventories are outdated.

### Requirements
- Show “Last updated” timestamp per hospital inventory snapshot across:
  - District overview list
  - Donor list in Recommendations
- Add freshness badge:
  - **Fresh:** updated within 24h (green)
  - **Aging:** 24–72h (amber)
  - **Stale:** >72h (red)
- Add warning banner when viewing recommendations if:
  - requesting hospital inventory is stale OR
  - top donor candidates are stale

### Acceptance Criteria
- Every hospital shown in recommendations displays a freshness badge.
- Stale warnings appear consistently based on thresholds.

---

## 3.2 Audit Logs for Inventory + Transfers (P0)
### Problem
Hospitals require accountability. Pilots fail without traceability.

### Requirements
- Create immutable AuditLog entries for:
  - Inventory snapshot created/overwritten (store old vs new)
  - Transfer status changes (old status → new status)
- Audit log record fields:
  - actor_user_id, hospital_id, action_type, entity_id, timestamp, metadata JSON

### Acceptance Criteria
- Any inventory overwrite produces an audit record with previous values.
- Transfer status updates create an audit record.

---

## 3.3 “Verified Hospital” Flag (P1)
### Problem
In demos/pilots, users need confidence donor hospitals are real participants.

### Requirements
- Add `verified` boolean to Hospital records
- Only SystemAdmin can toggle verification
- Display badge “Verified” on hospital cards and donor list

### Acceptance Criteria
- Verified badge appears wherever hospital identity is shown.
- Recommendation list can optionally sort verified hospitals higher (configurable).

---

## 3.4 Transfer Workflow Enhancements (P0)
### Problem
Transfers are the core operational workflow; current table-only view feels incomplete.

### Requirements
- Transfer request includes:
  - priority: Normal/Emergency
  - expected ETA (from maps)
  - notes (optional)
- Status transitions:
  - Requested → Accepted → Dispatched → Received → Closed
- Show “time since requested” and timestamps per stage
- Optional attachments (P2):
  - dispatch proof / receipt image (upload)

### Acceptance Criteria
- Transfer detail view shows full timeline of status changes with timestamps.
- Emergency transfers clearly labeled and influence donor search scope.

---

## 3.5 WhatsApp “Share Request” Deep Link (P0)
### Problem
Hospitals coordinate on WhatsApp; a link saves time without requiring official API.

### Requirements
- Add “Share on WhatsApp” button after creating a transfer request.
- Pre-fill message template:
  - requesting hospital
  - blood group + units
  - urgency
  - address
  - Google Maps route link (origin/destination)
- No WhatsApp Business API required for P0 (just deep link).

### Acceptance Criteria
- Clicking opens WhatsApp (web or app) with a pre-filled message.
- Message includes route link and request ID.

---

## 3.6 Recommendations Map Preview (P1)
### Problem
A visual map makes recommendations instantly understandable and adds demo wow.

### Requirements
- On Recommendations page, show small map panel:
  - pins: requesting hospital + donor candidates
  - highlight top recommended route
- Map provider:
  - Mapbox (preferred for UI) OR Google Maps JS
- Must not block page load:
  - load map lazily after list renders

### Acceptance Criteria
- Map loads after initial content; no blank screen.
- Pins match the donor list ordering.

---

## 4) Data Model Changes (High Level)
### Hospital
- add: `verified boolean default false`

### InventorySnapshot
- unchanged, but audit logs store diffs

### TransferRequest
- add: `notes text nullable`
- add: `eta_seconds int nullable` (captured at request time)

### AuditLog
- new table (see 3.2)

### (Optional P1/P2) Expiry/Wastage
If included in v0.2:
- add fields per blood group:
  - `expiring_24h`, `expiring_72h`, `expiring_7d`
or create `InventoryBatches` table for per-expiry tracking.

---

## 5) APIs (Add-on endpoints)
- `GET /audit?entity_type=...&entity_id=...` (admin)
- WhatsApp share can be generated client-side OR:
  - `POST /transfers/:id/share/whatsapp` (returns deep link payload)
- `PATCH /hospitals/:id/verify` (SystemAdmin only)
- `GET /recommendations/map-data?request_id=...` (optional convenience)

---

## 6) UX Updates
- Add chips:
  - Fresh/Aging/Stale
  - Verified
  - Emergency
- Add transfer detail screen with timeline
- Add “Share on WhatsApp” button on transfer confirmation

---

## 7) Priorities & Timeline
### P0 (must, 3–7 days)
- Data freshness badges + stale warnings
- Audit logs (inventory + transfers)
- Transfer workflow enhancements (timeline view)
- WhatsApp deep link sharing

### P1 (next, 5–10 days)
- Verified hospital flag + badge
- Recommendations map preview (lazy-loaded)

### P2 (later)
- Attachments on transfers
- Expiry/wastage tracking (batch model)

---

## 8) Success Metrics
- % transfer requests shared via WhatsApp
- Reduced time-to-action after alert (median)
- Increase in transfers completed successfully (Requested → Received)
- Reduced stale donor usage (donors updated >72h not selected)

---

## 9) Non-Functional Requirements
- Map and 3D visuals must be lazy-loaded
- All new features must preserve “no patient data” guarantee
- All actions must be audit logged

---
**End of PRD (Add-ons) v0.1 — Rakta**