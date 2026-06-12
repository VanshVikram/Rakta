# Final Design Document — Rakta (Wix-inspired + modern motion + Smoke Background)
**Date:** 2026-03-20  
**Product:** Rakta  
**Audience:** Public landing (stakeholders) + Hospital Admin dashboard (operators)  
**Design references:** Wix template screenshots (Images 1–6) + motion inspirations (3D/interactive hero, animated hero text, interactive cards, timeline, scroll-based showcase, hover-reactive features) + Rakta logo (Image 7, transparent) + 21st.dev “Spooky Smoke” shader background.  
**Tech target:** React + Vite **or** Next.js, with Tailwind CSS + TypeScript + shadcn/ui structure.

---

## 0) Brand vibe (human, not robotic)
Rakta should feel like:
- A **premium Indian healthcare product** (trustworthy, calm, clean)
- With **startup energy** (motion, interactivity, modern typography)
- Communicating **urgency without panic** (emergency-ready, not fear-driven)

First impression:
> “This looks like real hospital-grade software—alive, modern, and built for India.”

---

## 1) Visual direction

### 1.1 Wix-inspired layout rules we keep
- Full-width hero with strong image presence
- Capsule-style navigation (rounded white container + CTA)
- Two-column “About” sections (text + image)
- Clean grid cards for modules/services
- Split contact page (form left, info + map right)
- Lots of whitespace, subtle shadows, soft corners

### 1.2 What we change to make it Rakta
**Imagery becomes India + blood + emergency (non-graphic):**
- Indian hospitals, doctors, nurses
- CDSIMER / Dayananda Sagar imagery if available
- Blood donation/blood bags (clinical)
- Emergency bay / ambulance visuals (professional)

**Motion becomes a key differentiator:**
- Interactive hero (3D visual)
- Animated hero title (switching words)
- Scroll-based cinematic product showcase (dashboard reveal)
- Timeline section to narrate “How it works”
- Hover-reactive feature grid
- **Shader-based smoke background** (subtle, premium, tinted)

**Safety rule (must):**
- No gore, injuries, distress. Blood visuals must be clinical and respectful.

---

## 2) Brand kit (colors, type, tokens)

### 2.1 Colors
- **Primary Medical Blue:** `#0B3A8D` (primary CTAs, links, headers)
- **Rakta Red (accent):** `#B1121A` (alerts, urgency chips, highlights)
- **Safe Green:** `#16A34A`
- **Warning Amber:** `#F59E0B`
- **Background:** `#F7F8FA` + `#FFFFFF`
- **Text primary:** `#0F172A`
- **Text muted:** `#475569`
- **Borders:** `#E5E7EB`

**Rule:** Red is for urgency states, not general UI.

### 2.2 Typography
- **Headings:** Space Grotesk (700–800)
- **Body:** Inter (400–600)
- **Numbers (optional):** JetBrains Mono

### 2.3 Layout tokens
- Max width: 1200–1280px
- Section padding: 96px desktop / 56px mobile
- Card radius: 20px
- Button radius: 9999px (pill)
- Shadows: subtle, premium

---

## 3) Rakta Logo usage (transparent)

### 3.1 Logo placements
**Header (left pill):**
- Use the **RAKTA wordmark** inside the left capsule/pill.
- Height: 32px desktop / 28px mobile.

**Hero badge (above headline):**
- Use droplet-only if available; fallback to wordmark scaled down.

---

## 4) Motion system (high animation, controlled)

### 4.1 Accessibility (must)
Support `prefers-reduced-motion`:
- Disable heavy scroll transforms and continuous background animations when enabled.

### 4.2 Smoke background (shader) — design intent
We will use the 21st.dev “Spooky Smoke” WebGL shader as a **subtle ambient layer**, not a horror effect.

**Where it appears**
- Landing page **hero background layer** (behind content)
- Optional: CTA band background (lower opacity)

**How it should look**
- Very subtle movement
- Tinted towards Rakta palette:
  - default smoke color: `#0B3A8D` (blue) OR `#B1121A` (rakta red)
- Low contrast to maintain readability

**Opacity + layering rules**
- The canvas must be **behind** all content:
  - `absolute inset-0 -z-10`
- Add overlay gradient on top of canvas:
  - `bg-gradient-to-r from-white/95 via-white/80 to-white/20`
- Ensure text contrast remains AA/AAA where possible.

**Performance rules**
- Lazy render the shader only on desktop/tablet by default.
- On mobile:
  - fallback to a static gradient background OR reduce frame rate.
- If WebGL fails, fallback to a static gradient background.

---

## 5) IA (Information Architecture)

### 5.1 Landing page routes
- `/` landing
- `/#about`
- `/#platform`
- `/#pilot`
- `/#contact`
- `/login`
- `/app/*` dashboard (protected)

---

## 6) Landing page — final section plan + copy

### 6.1 Header (capsule nav)
Left: Rakta logo pill  
Right: About • Platform • Pilot • Contact + Log In

---

### 6.2 Hero (smoke background + interactive visual)
**Background layers (top to bottom):**
1) Hero content (text/buttons/cards)
2) Gradient readability overlay
3) **SmokeBackground canvas**
4) Base background color

Hero content:
- Badge: “RAKTA”
- Animated headline:
  - Make blood availability faster/smarter/proactive/district-ready/emergency-proof
- Subtext:
  - Forecast district demand and coordinate inventory and transfers—before shortages hit.
- CTA:
  - Request a Pilot, View Dashboard
- Trust chips:
  - Whole blood • 8 groups, Driving ETA, Bengaluru + Mangaluru pilot

---

### 6.3 Instant highlights (animated cards)
- 72h Risk Window
- 7‑Day Forecast
- Driving ETA

---

### 6.4 About (two-column)
Why Rakta? (same copy as previously approved)

---

### 6.5 Platform modules (hover-reactive grid)
Built for daily ops. Ready for emergencies.

---

### 6.6 How it works (timeline)
Update Inventory → Forecast → Alerts → Recommendations → Track Transfers

---

### 6.7 Dashboard preview (scroll-based showcase)
Cinematic reveal with a dashboard screenshot/video mock.

---

### 6.8 Pilot section
Bengaluru + Mangaluru focus.

---

### 6.9 Trust section
ABDM-aligned safe wording.

---

### 6.10 CTA band
Be ready before the emergency.

---

### 6.11 Contact split
Form + info + map.

---

## 7) Implementation addendum (Smoke background component)

### 7.1 Component to add
Create:
- `/components/ui/spooky-smoke-animation.tsx`  
Export:
- `SmokeBackground`

### 7.2 Dependencies
No external NPM dependency required beyond React itself, since it uses WebGL2 directly.
(Keep `framer-motion` separate; not required for this shader.)

### 7.3 Integration placement (Hero)
In the landing Hero component:
- Put `<SmokeBackground smokeColor="#0B3A8D" />` behind content.
- Add a gradient overlay div above it to keep text readable.

### 7.4 Best smoke colors for Rakta
- Calm/medical: `#0B3A8D` (recommended default)
- Emergency accent: `#B1121A` (use sparingly; maybe only CTA band)
- Neutral fallback: `#808080` (if you want very subtle)

### 7.5 Fallback behavior (must)
If WebGL2 is not supported:
- show a static gradient background
- do not break layout

---

## 8) Quality checklist (final)
- Capsule nav matches Wix vibe
- Rakta logo used consistently
- Smoke background is subtle + readable (not overpowering)
- Reduced-motion supported
- Mobile has safe fallback (no heavy GPU usage)
- No graphic imagery; Indian healthcare visuals only

---
**End of design doc (with smoke background).**