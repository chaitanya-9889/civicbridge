# GEMINI.md — CivicBridge Master Engineering Contract

This document serves as the authoritative architecture, domain, and workflow contract across all 8 development blocks of **CivicBridge**.

## 1. Project Overview & Execution Environment

- **Project:** **CivicBridge** — A full-stack Civic Complaint Portal enabling registry-verified resident reporting, dual-scope issue tracking, AI-assisted classification/triage, Before/After media verification, and dynamic SLA governance.
- **Developer:** Solo software engineer working on **Windows 11/10** using **Windows PowerShell** and **Antigravity IDE**.
- **Shell & Runtime Rules:**
  - Always use **Windows PowerShell** syntax exclusively (no bash `source`, `rm -rf`, `&&`, or POSIX-only idioms).
  - Always create and invoke the Python environment via `backend\.venv\Scripts\python.exe` and `backend\.venv\Scripts\pip.exe`.
  - Keep all code, configuration defaults, tests, UI copy, seed data, and documentation **strictly city-agnostic** — zero hardcoded real city, town, ward, or local street names anywhere.
  - Keep all documentation and comments clean and production-grade — never include course/lab/experiment labels or syllabus numbers.
- **Secrets Hygiene:**
  - NEVER print, log, echo, inspect, modify, or commit `backend/.env`, `DATABASE_URL`, `JWT_SECRET_KEY`, `GEMINI_API_KEY`, or any secret credentials.
  - Only maintain `backend/.env.example` and `frontend/.env.example` with safe placeholder values.

## 2. Tech Stack (100% Free Tier)

- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy 2.x (`pool_pre_ping=True`), `psycopg2-binary`, `PyJWT`, `bcrypt` (strictly NO `passlib`), `Pillow`, `python-multipart`, `pydantic-settings`, `python-dotenv`, `pytest`, `httpx`.
- **Database:** PostgreSQL on **Neon** (`pool_pre_ping=True`).
- **Frontend:** React (Vite), **Tailwind CSS v4** (`@tailwindcss/vite`), Axios, `lucide-react`, `recharts`, `leaflet`, `react-leaflet` (OpenStreetMap tiles — zero paid map keys).
- **AI Provider:** Google AI Studio **Gemini API** (English-only backend integration via `GEMINI_API_KEY` with deterministic Python fallback).
- **Deployment Targets:**
  - Frontend: **Vercel**
  - Backend: **Render** 512 MB RAM free tier (strictly NO local PyTorch, TensorFlow, or heavy ML weights)
  - Database: **Neon** PostgreSQL

## 3. Finalized Domain Specifications

### 3.1 City-Agnostic Single-Locality Pilot
- Phase 1 serves one configurable ~2 km × 2 km bounded pilot locality defined in `backend/app/core/locality.py`.
- Center coordinates (`PILOT_CENTER_LAT`, `PILOT_CENTER_LNG`), half-span (`PILOT_HALF_SPAN_DEG`), and locality display name (`PILOT_LOCALITY_NAME`) are configurable via `backend/.env` so dense OpenStreetMap street tiles can be targeted without hardcoding any real city or municipality.
- The pilot locality contains **5 generic sub-zones**:
  1. `Central Avenue`
  2. `North Residential`
  3. `South Residential`
  4. `East Market Zone`
  5. `West Civic Sector`
- **Geofencing:** Frontend maps apply Leaflet `maxBounds` locking to the configured bounding box; the backend enforces bounding-box pin validation via `is_within_pilot_bounds(lat, lng)` and models 4–6 local sensitive landmarks (e.g., schools, clinics, transit hubs) for proximity/severity context.

### 3.2 Four-Table Registry, Authentication & Account Logging
1. `households`: Official property records (`house_code`, `door_no_address`, `zone`, `lat`, `lng`, `utility_conn_id`).
2. `resident_registry`: Official people records linked to `households` containing `date_of_birth` (enforcing `age >= 18` via Pydantic validation AND a PostgreSQL `CHECK` constraint — never storing a static `age` integer), `full_name`, and `phone`.
3. `users`: Dedicated authentication accounts storing `email`, `bcrypt` password hash, and `PyJWT` RBAC role (`CITIZEN`, `OFFICER`, `ADMIN`).
   - Residents claim an account by verifying normalized `house_code`, `full_name` (case-insensitive, collapsed whitespace), `date_of_birth` (>= 18), and `phone` (digits-only last 10 digits) against `households` + `resident_registry`.
   - A unique `registry_id` constraint prevents duplicate account claims for the same resident record.
   - After verification, the resident sets `email` + `password` and thereafter logs in exclusively via `email` + `password`.
   - Officers link to `department_id`; Admins hold dedicated administrative accounts.
4. `account_logs`: Dedicated immutable audit log recording all registration and login attempts, enforcing a **5-attempt failure lockout**.
5. **Synthetic Dataset Split:** Seed data in `resident_registry` includes both pre-activated citizen accounts (for immediate map, feed, and analytics demos) and unclaimed adult + underage entries (to verify live claim registration and under-18 rejection).

### 3.3 Unified `complaints` Table, Dynamic `categories` & Dual-Scope Privacy
- **`categories` Table:** Data-driven issue taxonomy (`code`, `name`, `default_scope`, `department_id`, `base_severity`, `sla_hours`) spanning diverse municipal problems (e.g., dead animal, open manhole, pothole, streetlight, street drainage, house tap/water, domestic sewer, doorstep waste) so semantically distinct categories (such as domestic sewer vs. street drainage) never cross-merge.
- **Unified `complaints` Table:** Serves both `PUBLIC` and `HOUSEHOLD` scopes:
  - **`PUBLIC` Track:**
    - Rendered on an anonymized locality map and community feed with **zero citizen PII**.
    - Backend automatically redacts phone-number patterns from public complaint descriptions.
    - Supports 30–50m proactive "+1" duplicate detection via `complaint_upvotes` and optional `parent_complaint_id` merge linkage.
  - **`HOUSEHOLD` Track:**
    - Strictly private (`100%` restricted to the submitting resident, assigned Department Officer, and Admin).
    - Separate per-filer tickets (never publicly aggregated or upvoted).
    - Includes a nullable `outage_cluster_id`: when 3+ open `HOUSEHOLD` complaints of the same utility category occur within 50m, priority is silently boosted and an Officer/Admin Street Outage Alert is generated without exposing private addresses to other citizens.

### 3.4 English-Only Gemini API & Deterministic Fallback
- **Two-Stage Hybrid Pipeline:**
  1. Fast deterministic pre-filter: 30–50m spatial proximity + matching category + open status.
  2. Backend-only Google AI Studio Gemini API (`GEMINI_API_KEY` in `backend/.env`) for:
     - English semantic duplicate / cluster matching
     - Auto-category suggestion
     - Bounded SLA urgency scaling applied to category default `sla_hours`:
       - `NORMAL` = `100%` of `sla_hours`
       - `HIGH` = `60%` of `sla_hours`
       - `CRITICAL` = `35%` of `sla_hours` (with a strict **12-hour minimum floor**)
     - Optional Before/After photo sanity check
- **Deterministic Fallback:** Automatically falls back to lightweight Python fuzzy matching and `NORMAL` (100%) SLA scaling whenever offline, rate-limited, unconfigured, or when `ENABLE_GEMINI_AI=false` (default during `pytest`).

### 3.5 Strict Complaint Lifecycle, Neon `BYTEA` Media & Dynamic SLA
- **Lifecycle State Machine:**
  - Core path: `Submitted -> Verified -> Assigned -> In Progress -> Resolved`
  - Audited branches: `Rejected` and `Reopened` transitions with mandatory audit trail notes.
- **Zero-Extra-Account Media (`BYTEA`):**
  - Uploaded Before/After photos are processed server-side with **Pillow**: EXIF metadata is stripped and images are compressed to `< 150 KB` WebP/JPEG.
  - Stored directly in Neon PostgreSQL `complaint_media` (`BYTEA`) so Render's ephemeral filesystem resets never wipe evidence.
  - Media binary payloads are never embedded in list/detail JSON responses; they stream through RBAC-protected `GET /media/{media_id}`.
- **Officer Closure & Soft GPS Check:**
  - Officer closure requires an after-photo and records a soft `location_mismatch_warning` flag if optional closure GPS exceeds 50m from the complaint pin (never hard-blocking valid field closures).
- **Citizen Fix Confirmation:**
  - 7-day confirmation window capped at **2 automatic reopens** before escalating to Admin adjudication.
- **Dynamic SLA Breach Evaluation:**
  - SLA breach status is computed dynamically at query time against `sla_deadline`, ensuring Render free-tier sleep cycles never miss overdue escalations.

## 4. Mandatory Engineering Workflow Rules

1. **Inspect Before Coding Frontend:** Always inspect live backend schemas, models, and routers before writing or updating frontend components or API clients.
2. **Auth Implementation Discipline:** Use `PyJWT` and `bcrypt` directly (`import jwt`, `import bcrypt`). Strictly do NOT install or import `passlib`.
3. **PowerShell & Venv Execution:** Always invoke Python and test tools via `backend\.venv\Scripts\python.exe`. Never use bash-only syntax.
4. **Secrets Protection:** Never read, print, log, echo, inspect, or commit `.env` or secret values in terminal output, logs, or code.
5. **Pre-Completion Verification Gate:** Before concluding any block, always run and confirm passing output for:
   - `backend\.venv\Scripts\python.exe -m pytest backend/tests -v`
   - `npm run lint` (in `frontend/`)
   - `npm run build` (in `frontend/`)
