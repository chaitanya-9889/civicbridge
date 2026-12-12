# CivicBridge — Software Engineering Project Plan

## 1. Executive Overview & Objectives

**CivicBridge** is a full-stack, city-agnostic Civic Complaint Portal designed and delivered by a solo software engineer to modernize municipal issue intake, field triage, and Service Level Agreement (SLA) accountability within a configurable single-locality pilot.

### Core Platform Objectives
1. **Verified, Age-Compliant Onboarding:** Enforce authentic resident identity verification using a 4-table registry architecture (`households`, `resident_registry`, `users`, and `account_logs`), requiring verified adult (`>= 18` years) residency via normalized `house_code`, `full_name`, `date_of_birth`, and `phone` matching before account activation, alongside a 5-attempt failure lockout.
2. **Dual-Scope Privacy Architecture:** Support both **Public Civic Issues** (visible on an anonymized locality map and community feed with proactive `30-50m` "+1" duplicate upvoting and automatic phone-number redaction) and **Private Household Utilities** (strictly isolated per-filer tickets visible only to the submitting resident, assigned Department Officer, and Admin, with silent `50m` multi-household outage clustering).
3. **Configurable Single-Locality Pilot:** Restrict spatial submissions and map navigation to a configurable ~2 km × 2 km bounded pilot area with five generic sub-zones (`Central Avenue`, `North Residential`, `South Residential`, `East Market Zone`, `West Civic Sector`), ensuring zero hardcoded city, town, ward, or street dependencies.
4. **Hybrid AI Triage with Deterministic Resilience:** Pair fast spatial and category pre-filtering with an English-only backend **Gemini API** integration for semantic duplicate/cluster matching, category suggestion, and bounded SLA urgency scaling (`NORMAL = 100%`, `HIGH = 60%`, `CRITICAL = 35%` with a `12`-hour floor), backed by an automatic deterministic Python fallback.
5. **Tamper-Resistant Evidence & Dynamic SLA Governance:** Process Before/After photos server-side with **Pillow** (EXIF stripping and `< 150 KB` compression) and persist image payloads in Neon PostgreSQL `complaint_media` (`BYTEA`) behind RBAC-protected streaming endpoints, eliminating Render ephemeral disk data loss. Evaluate SLA breach states dynamically on query against `sla_deadline`.

---

## 2. Process Model

CivicBridge follows an **Iterative-Incremental Agile Process Model** tailored to a 15-week solo engineering schedule with built-in pilot-and-feedback checkpoints. Each increment delivers a vertically integrated, test-verified capability slice (backend schema/endpoints, security controls, frontend UI, and automated checks) before advancing to the next block.

```mermaid
flowchart LR
    I1["Increment 1 (Weeks 1-2): Foundation, Config, Locality Geofence & Health Shell"]
    I2["Increment 2 (Weeks 3-4): 4-Table Registry, PyJWT/bcrypt Auth & Account Lockout"]
    I3["Increment 3 (Weeks 5-6): Unified Complaints, Categories, Dual-Scope & Redaction"]
    I4["Increment 4 (Weeks 7-8): Before/After Pillow Media BYTEA & RBAC Streaming"]
    P1{{"Pilot Checkpoint 1: Core Intake & Registry Review"}}
    I5["Increment 5 (Weeks 9-10): Lifecycle Transitions, Confirm/Reopen & Dynamic SLA"]
    I6["Increment 6 (Weeks 11-12): Two-Stage Gemini AI Matching & Bounded SLA Scaling"]
    I7["Increment 7 (Weeks 13-14): Leaflet MaxBounds Map, Outage Alerts & Analytics"]
    I8["Increment 8 (Week 15): End-to-End QA, Hardening & Cloud Deployment"]
    P2{{"Pilot Checkpoint 2: Locality Simulation & Release Sign-Off"}}

    I1 --> I2 --> I3 --> I4 --> P1 --> I5 --> I6 --> I7 --> I8 --> P2
```

### Cadence & Quality Gates
- **Increment Rhythm:** Short 1-to-2-week vertical slices mapped across the 8 engineering blocks.
- **Definition of Done per Increment:** All schema constraints, RBAC boundaries, and business logic verified via `pytest`, frontend linted via `npm run lint`, production bundle verified via `npm run build`, and environment secrets strictly isolated from source control.
- **Pilot Checkpoints:** Mid-cycle and pre-release dry runs validate boundary geofencing, under-18 registration rejection, private household isolation, offline AI fallback, and dynamic SLA escalation.

---

## 3. Project Scope

| Scope Category | Phase 1 MVP (In-Scope) | Phase 2 Expansion (Out-of-Scope) |
| :--- | :--- | :--- |
| **Geography** | Single configurable ~2 km × 2 km pilot locality with 5 generic sub-zones (`Central Avenue`, `North Residential`, `South Residential`, `East Market Zone`, `West Civic Sector`) and Leaflet `maxBounds` lock | Multi-locality / multi-municipality federation and cross-ward administrative hierarchy |
| **Identity & Access** | 4-table registry claim (`households`, `resident_registry`, `users`, `account_logs`), 18+ age check, `PyJWT` + `bcrypt` RBAC (`CITIZEN`, `OFFICER`, `ADMIN`), 5-attempt failure lockout | Third-party OAuth / SSO government ID federation and biometric MFA |
| **Complaint Intake** | Unified `complaints` table, data-driven `categories`, `PUBLIC` map/feed with "+1" upvoting & phone redaction, `HOUSEHOLD` private tracking & 50m 3+ outage cluster alerts | Native iOS/Android mobile apps, offline-first SQLite sync, and automated citizen SMS/WhatsApp bots |
| **AI & Intelligence** | Backend-only English Gemini API for semantic match, category suggestion, bounded SLA scaling (`100%`/`60%`/`35%`, 12h floor), optional photo sanity check + Python fallback | Local PyTorch/TensorFlow computer-vision models, multilingual NLP translation pipelines, predictive maintenance forecasting |
| **Media & Evidence** | Server-side Pillow EXIF strip + `< 150 KB` WebP/JPEG stored in Neon PostgreSQL `BYTEA`, RBAC `GET /media/{media_id}`, soft 50m GPS closure warning | Dedicated object storage buckets (S3/R2/Cloudinary) and live video streaming evidence |
| **Governance & Billing** | `Submitted -> Verified -> Assigned -> In Progress -> Resolved` (+ `Rejected`, `Reopened`), 7-day citizen confirmation (max 2 auto-reopens), dynamic query-time SLA checks | Municipal utility billing, payment gateway integration, and contractor ERP/payroll disbursement |

---

## 4. Four-View Work Breakdown Structure (WBS)

### 4.1 Process-Based WBS

Organizes delivery by software engineering lifecycle phases across all 8 project blocks.

```mermaid
flowchart TD
    Root["CivicBridge Process-Based WBS"]
    P1["1. Initiation & Architecture"]
    P2["2. Backend Engineering"]
    P3["3. Frontend & GIS Engineering"]
    P4["4. AI & Media Pipeline"]
    P5["5. Verification & Deployment"]

    Root --> P1
    Root --> P2
    Root --> P3
    Root --> P4
    Root --> P5

    P1 --> P1A["1.1 Domain Specs & GEMINI.md"]
    P1 --> P1B["1.2 Pilot Locality & WBS/RTM"]
    P2 --> P2A["2.1 4-Table Registry & Auth"]
    P2 --> P2B["2.2 Unified Complaints & Lifecycle"]
    P3 --> P3A["3.1 Tailwind v4 Shell & Workspaces"]
    P3 --> P3B["3.2 Leaflet Map & Recharts Analytics"]
    P4 --> P4A["4.1 Pillow EXIF Strip & BYTEA Store"]
    P4 --> P4B["4.2 Hybrid Gemini + Fallback Engine"]
    P5 --> P5A["5.1 Pytest, Lint & Build Gates"]
    P5 --> P5B["5.2 Neon, Render & Vercel Rollout"]
```

| WBS Code | Lifecycle Phase | Key Deliverables |
| :--- | :--- | :--- |
| **1.1** | Initiation & Contract | `GEMINI.md`, `.gitignore`, `.env.example` templates, security & city-agnostic guardrails |
| **1.2** | Planning & Requirements | `docs/project-plan.md`, Process Model, 4-View WBS, Risk Register, RTM (`FR-01`..`FR-17`, `NFR-01`..`NFR-06`) |
| **2.1** | Identity & Database Core | SQLAlchemy 2.x Neon session, `households`, `resident_registry` (18+ CHECK), `users`, `account_logs` lockout |
| **2.2** | Complaint & Governance Core | `categories`, `complaints`, `complaint_upvotes`, `outage_clusters`, lifecycle transitions, dynamic SLA query logic |
| **3.1** | Frontend Foundation & Workspaces | Vite + React + Tailwind CSS v4, Axios client, Citizen/Officer/Admin role workspaces, private vs. public views |
| **3.2** | GIS & Analytics | Leaflet + OpenStreetMap `maxBounds` map, pin validation, community feed, Recharts SLA & zone dashboards |
| **4.1** | Media Verification | Pillow EXIF removal, `< 150 KB` compression, Neon `BYTEA` persistence, RBAC streaming, soft 50m GPS warning |
| **4.2** | AI Triage & Fallback | Spatial/category pre-filter, English Gemini API client, bounded SLA scaler, deterministic Python fallback |
| **5.1** | Quality Assurance | `pytest` integration & mock-failure suites, `npm run lint`, `npm run build`, RBAC/privacy penetration checks |
| **5.2** | Cloud Delivery | Neon PostgreSQL provisioning, Render 512MB RAM backend service, Vercel frontend deployment |

---

### 4.2 Product-Based WBS

Decomposes **CivicBridge** into concrete software subsystems and deployable modules.

```mermaid
flowchart TD
    Prod["CivicBridge Product-Based WBS"]
    BE["1. FastAPI Backend"]
    DB["2. Neon PostgreSQL Schema"]
    AI["3. AI & Media Services"]
    FE["4. React + Vite Frontend"]

    Prod --> BE
    Prod --> DB
    Prod --> AI
    Prod --> FE

    BE --> BE1["1.1 Core Config & Locality Bounds"]
    BE --> BE2["1.2 PyJWT + bcrypt Auth & Lockout"]
    BE --> BE3["1.3 Complaints, Upvotes & Outage Alerts"]
    BE --> BE4["1.4 Lifecycle State Machine & SLA"]
    DB --> DB1["2.1 Registry & Users (4 Tables)"]
    DB --> DB2["2.2 Categories & Unified Complaints"]
    DB --> DB3["2.3 BYTEA Media & Audit Logs"]
    AI --> AI1["3.1 Gemini Client + Python Fallback"]
    AI --> AI2["3.2 Pillow EXIF Stripper & Compressor"]
    FE --> FE1["4.1 Landing & Auth Flow"]
    FE --> FE2["4.2 Citizen, Officer & Admin Portals"]
    FE --> FE3["4.3 OSM Leaflet Map & Recharts"]
```

| WBS Code | Product Subsystem | Concrete Components & Artifacts |
| :--- | :--- | :--- |
| **1.1** | Core Config & Geofence | `backend/app/core/config.py`, `backend/app/core/locality.py`, `GET /health`, `GET /locality` |
| **1.2** | Auth & Registry Verification | Normalized claim verifier, `PyJWT` token issuer, `bcrypt` hashing, 5-attempt `account_logs` lockout |
| **1.3** | Dual-Scope Complaint Engine | `PUBLIC` feed/upvote deduplication, phone redaction filter, `HOUSEHOLD` strict ACL & 50m 3+ outage cluster trigger |
| **1.4** | Lifecycle & SLA Governance | Audited state transitions, 7-day citizen confirm/reopen (cap 2), dynamic query-time SLA breach evaluation |
| **2.1** | Identity Persistence | `households`, `resident_registry` (DOB `>= 18` CHECK), `users` (unique `registry_id`), `account_logs` |
| **2.2** | Civic Operations Persistence | `departments`, `categories`, `complaints`, `complaint_upvotes`, `outage_clusters`, `complaint_audit_logs` |
| **2.3** | Binary Media Persistence | `complaint_media` (`BYTEA`) with RBAC-gated streaming via `GET /media/{media_id}` |
| **3.1** | Hybrid Intelligence | 30–50m spatial + category filter, Gemini semantic matcher & bounded SLA scaler, `ENABLE_GEMINI_AI=false` test mode |
| **3.2** | Image Sanitization | Pillow pipeline stripping EXIF/GPS tags and capping payload size below `150 KB` |
| **4.1** | Web Foundation | `frontend/src/services/api.js`, `App.jsx` live health/locality banner, responsive Tailwind v4 shell |
| **4.2** | Role Workspaces | Citizen reporting & confirmation UI, Officer queue & after-photo closure, Admin categories/outage/adjudication UI |
| **4.3** | Spatial & BI Layer | `react-leaflet` OpenStreetMap `maxBounds` map, sensitive landmark overlays, `recharts` SLA metrics |

---

### 4.3 Geographical WBS

Maps runtime boundaries, physical deployment environments, and configurable spatial topology without hardcoding any real locality.

```mermaid
flowchart LR
    Dev["1. Local Windows Dev Workstation (PowerShell, .venv, Vite)"]
    Field["2. Citizen & Officer Web Clients (Desktop & Mobile Browsers)"]
    Pilot["3. Configurable Single Pilot Locality (~2 km x 2 km)"]
    Cloud["4. 100% Free-Tier Cloud Runtime"]

    Dev --> Cloud
    Field --> Cloud
    Pilot --> Field

    Pilot --> Z1["Central Avenue"]
    Pilot --> Z2["North Residential"]
    Pilot --> Z3["South Residential"]
    Pilot --> Z4["East Market Zone"]
    Pilot --> Z5["West Civic Sector"]

    Cloud --> C1["Vercel Edge (React SPA)"]
    Cloud --> C2["Render 512MB (FastAPI + Pillow)"]
    Cloud --> C3["Neon Serverless (PostgreSQL + BYTEA)"]
    Cloud --> C4["Google AI Studio (Gemini API)"]
```

| WBS Code | Geographical / Runtime Tier | Scope & Constraints |
| :--- | :--- | :--- |
| **1.0** | Local Windows 11/10 Dev | PowerShell CLI, `backend\.venv\Scripts\python.exe`, Vite HMR on `localhost:5173`, FastAPI on `localhost:8000` |
| **2.0** | Field & Desk Clients | Responsive browser access for citizens submitting pins/photos, field officers uploading closure photos, and admins |
| **3.0** | Pilot Locality & 5 Sub-Zones | Configurable `PILOT_CENTER_LAT`, `PILOT_CENTER_LNG`, `PILOT_HALF_SPAN_DEG`; 5 generic zones + 4–6 sensitive landmarks |
| **4.1** | Frontend Hosting (Vercel) | Static Vite production bundle serving Tailwind v4 SPA and OpenStreetMap Leaflet tiles |
| **4.2** | API Hosting (Render Free Tier) | 512 MB RAM stateless Python runtime (no local ML weights, no reliance on ephemeral local disk for uploads) |
| **4.3** | Database Tier (Neon) | Serverless PostgreSQL with `pool_pre_ping=True`, relational tables, and `BYTEA` image storage |
| **4.4** | External AI Endpoint | Backend-only HTTPS calls to Google AI Studio Gemini API with automatic offline/rate-limit fallback |

---

### 4.4 Role-Based WBS (Solo Developer Rotation Across 4 Functional Hats)

Because **CivicBridge** is built by a single engineer, responsibilities are structured into four explicit engineering hats rotated systematically during each block.

```mermaid
flowchart TD
    Solo["Solo Software Engineer"]
    H1["Hat 1: Product & Requirements Lead"]
    H2["Hat 2: Backend & Database Engineer"]
    H3["Hat 3: Frontend & GIS Engineer"]
    H4["Hat 4: QA, Security & DevOps Engineer"]

    Solo --> H1
    Solo --> H2
    Solo --> H3
    Solo --> H4

    H1 --> H1A["Scope, RTM, Pilot Rules & Demo Seeds"]
    H2 --> H2A["SQLAlchemy 2.x, PyJWT/bcrypt, Gemini & Pillow"]
    H3 --> H3A["React, Tailwind v4, Leaflet Maps & Recharts"]
    H4 --> H4A["Pytest, Privacy Audits, Render/Neon/Vercel Ops"]
```

| Hat / Role | Core Responsibilities | Primary Outputs & Guardrails |
| :--- | :--- | :--- |
| **Hat 1: Product & Requirements Lead** | Define dual-scope privacy boundaries, category taxonomy, SLA scaling rules, and synthetic adult/underage datasets | `GEMINI.md`, `docs/project-plan.md`, synthetic seed matrices, acceptance criteria |
| **Hat 2: Backend & Database Engineer** | Implement FastAPI routers, 4-table registry verification, `PyJWT`/`bcrypt` auth, Pillow `BYTEA` pipeline, and Gemini hybrid triage | `backend/app/*`, SQLAlchemy models, dynamic SLA query evaluation, PII phone redaction |
| **Hat 3: Frontend & GIS Engineer** | Inspect backend contracts first; build responsive Tailwind v4 views, `react-leaflet` `maxBounds` maps, and Recharts analytics | `frontend/src/*`, `api.js`, Citizen/Officer/Admin workspaces, Before/After visual inspection |
| **Hat 4: QA, Security & DevOps Engineer** | Maintain secret hygiene, enforce PowerShell `.venv` workflows, write `pytest` suites, run `lint`/`build`, and manage cloud config | `backend/tests/*`, `.gitignore`, `.env.example`, Render/Vercel/Neon deployment stability |

---

## 5. Risk Register

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | **Neon PostgreSQL Cold Starts:** Serverless compute sleep causes stale pooled connections or transient first-query latency | Medium | Medium | Configure SQLAlchemy with `pool_pre_ping=True`, expose `/health` (`SELECT 1` with `503` handling), and display graceful backend status/retry states in UI |
| **RSK-02** | **Render 512MB RAM & Ephemeral Disk Wipes:** Heavy local ML libraries cause OOM crashes and container restarts erase local `uploads/` files | High | High | Ban local PyTorch/heavy ML models; call Gemini API externally; strip EXIF and compress photos via Pillow (`< 150 KB`) directly into Neon PostgreSQL `complaint_media` (`BYTEA`) |
| **RSK-03** | **GPS Drift & Out-of-Locality Pins:** Mobile browser GPS inaccuracies or manual mis-clicks place complaints outside pilot bounds or fail valid field closures | Medium | Medium | Enforce Leaflet `maxBounds` map lock plus backend `is_within_pilot_bounds()` validation on submission; use a soft `location_mismatch_warning` flag (> 50m) on officer closure instead of hard-blocking |
| **RSK-04** | **Household Address PII Leakage:** Private utility tickets (`house tap/water`, `domestic sewer`, `doorstep waste`) accidentally surface on public feeds or maps | Low | Critical | Separate `PUBLIC` and `HOUSEHOLD` query scopes at the backend service layer; enforce RBAC ownership checks on detail/media routes; restrict 50m multi-household outage alerts to Officer/Admin roles |
| **RSK-05** | **Public Description Phone-Number Leakage:** Citizens include personal mobile numbers inside public complaint text fields | Medium | High | Run deterministic backend regex redaction across all `PUBLIC` complaint descriptions prior to persistence or public API serialization |
| **RSK-06** | **Fake or Premature Officer Closures:** Officers mark complaints resolved without performing physical field repairs | Medium | High | Mandate an uploaded after-photo to transition to `Resolved`, record GPS mismatch flags when > 50m, provide optional Gemini sanity check, and grant citizens a 7-day confirmation window (up to 2 auto-reopens) |
| **RSK-07** | **Gemini API Rate Limits or Outages:** External LLM calls fail, hit free-tier quotas, or slow down automated test suites | Medium | Medium | Filter candidates deterministically (`30-50m` spatial + category + open status) first; fall back automatically to Python fuzzy matching and `NORMAL` (`100%`) SLA scaling; disable via `ENABLE_GEMINI_AI=false` in `pytest` |
| **RSK-08** | **Solo Developer Scope Creep:** Expanding into multi-city federation, payment systems, or native apps delays core delivery | Medium | High | Enforce strict Phase 1 single-locality boundaries, defer Phase 2 features explicitly, and gate each of the 8 blocks on `pytest`, `npm run lint`, and `npm run build` |

---

## 6. Starter Requirements Traceability Matrix (RTM)

### 6.1 Functional Requirements (`FR-01` – `FR-17`)

| Req ID | Requirement Title | Specification Summary | Planned Module / Component | Verification Method |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | **Service Health & Locality Discovery** | Expose `GET /`, `GET /health` (`SELECT 1` live Neon probe), and `GET /locality` returning configurable map bounds and 5 sub-zones | `backend/app/main.py`, `locality.py`, `App.jsx` | `pytest` (`test_health.py` 200 & mocked 503) + UI live badge |
| **FR-02** | **Email + Password Login (`PyJWT` & `bcrypt`)** | Authenticate `CITIZEN`, `OFFICER`, and `ADMIN` users via `email` + `bcrypt` password verification issuing `PyJWT` RBAC bearer tokens | Auth router, security utility, `users` table | `pytest` login & RBAC token tests |
| **FR-03** | **Dynamic Issue Categories & Department Routing** | Manage data-driven `categories` (`code`, `name`, `default_scope`, `department_id`, `base_severity`, `sla_hours`) preventing cross-category merges | `categories` & `departments` tables, category router | `pytest` category mapping & routing tests |
| **FR-04** | **Public Civic Issue Submission & PII Redaction** | Allow verified citizens to file `PUBLIC` complaints with coordinates, category, description, and automatic backend phone-number redaction | `complaints` service, redaction helper | `pytest` asserting phone masking on `PUBLIC` payloads |
| **FR-05** | **Proactive `30-50m` "+1" Upvoting & Merge Link** | Detect open `PUBLIC` complaints of matching category within `30-50m` and offer "+1" upvoting (`complaint_upvotes`) or optional `parent_complaint_id` merge | Spatial matcher, `complaint_upvotes`, Citizen form | `pytest` duplicate detection & upvote uniqueness tests |
| **FR-06** | **Anonymized Public Locality Map & Community Feed** | Render open and resolved `PUBLIC` complaints on an OSM Leaflet map and feed with zero citizen PII exposed | Public feed/map router, Leaflet map view | `pytest` schema leakage check + UI inspection |
| **FR-07** | **Strict Complaint Lifecycle Transitions** | Enforce audited transitions: `Submitted -> Verified -> Assigned -> In Progress -> Resolved`, plus `Rejected` and `Reopened` with mandatory notes | Lifecycle service, `complaint_audit_logs` | `pytest` valid/invalid state transition tests |
| **FR-08** | **Officer Queue, Assignment & Closure Workflow** | Allow department officers to verify, accept, update progress, and resolve tickets with mandatory after-photo evidence | Officer router & Officer workspace | `pytest` officer RBAC & closure validation tests |
| **FR-09** | **Soft `50m` Closure GPS Mismatch Flag** | Record a non-blocking `location_mismatch_warning` flag when optional officer closure GPS exceeds `50m` from complaint coordinates | Closure endpoint, Haversine distance utility | `pytest` > 50m warning flag & closure success test |
| **FR-10** | **Citizen 7-Day Fix Confirmation & Auto-Reopen Cap** | Allow citizens to confirm fixes or reopen within a 7-day window, capped at 2 automatic reopens before Admin adjudication | Confirmation/reopen service, Citizen UI | `pytest` reopen count `1`, `2`, and `3` (Admin escalation) |
| **FR-11** | **Dynamic Query-Time SLA Breach Evaluation** | Compute SLA overdue/breached status dynamically against `sla_deadline` on query so Render free-tier sleep never misses breaches | SLA query expression / helper, Officer/Admin views | `pytest` mocked overdue `sla_deadline` test |
| **FR-12** | **Admin Governance & Locality Analytics** | Provide Admin dashboards (`recharts`) for SLA compliance, sub-zone hotspots, user/officer management, and reopen adjudication | Admin router, Recharts analytics view | `pytest` admin RBAC & aggregation tests + UI build |
| **FR-13** | **Private Household Utility Intake & PII Isolation** | Support `HOUSEHOLD` scope (`house tap/water`, `domestic sewer`, `doorstep waste`) as separate per-filer tickets visible strictly to filer, assigned Officer, and Admin | `complaints` scope ACL, Household portal | `pytest` cross-citizen 403 isolation & public feed exclusion |
| **FR-14** | **Officer-Only `50m` Multi-Household Outage Cluster Alert** | Silently group `3+` open `HOUSEHOLD` complaints of the same utility category within `50m` via `outage_cluster_id`, boost priority, and alert Officers/Admins | Outage cluster engine, `outage_clusters`, Officer/Admin alert panel | `pytest` 2 vs. 3 household threshold & citizen invisibility test |
| **FR-15** | **Configurable Single-Locality Geofence Boundary Validation** | Configure ~2 km × 2 km bounds and 5 generic sub-zones via `.env`; enforce Leaflet `maxBounds` on client and `is_within_pilot_bounds()` on API | `locality.py`, submission validator, Leaflet `maxBounds` | `pytest` inside-bounds vs. outside-bounds (`422`) tests |
| **FR-16** | **Registry-Verified `18+` Account Creation & `account_logs` Lockout** | Claim accounts by matching normalized `house_code`, `full_name`, `date_of_birth` (`>= 18` Pydantic + DB CHECK), and 10-digit `phone`; enforce unique `registry_id` and 5-attempt lockout | `households`, `resident_registry`, `users`, `account_logs` | `pytest` adult claim, < 18 rejection, duplicate claim, and 5-fail lockout |
| **FR-17** | **Bounded English Gemini SLA Scaling & Neon `BYTEA` EXIF-Stripped Media** | Apply two-stage Gemini matching & bounded SLA scaling (`100%`/`60%`/`35%`, 12h floor) with fallback; strip EXIF and store `< 150 KB` WebP/JPEG in `BYTEA` via RBAC `GET /media/{media_id}` | AI triage service, Pillow media service, `complaint_media` | `pytest` SLA floor/fallback checks, EXIF removal, size `< 150 KB`, media RBAC |

### 6.2 Non-Functional Requirements (`NFR-01` – `NFR-06`)

| Req ID | Quality Attribute | Target Threshold / Constraint | Verification Strategy |
| :--- | :--- | :--- | :--- |
| **NFR-01** | **Authentication & Secret Security** | `PyJWT` + `bcrypt` only (no `passlib`); zero `.env`, `DATABASE_URL`, or `GEMINI_API_KEY` exposure in code, logs, or git | Code audit, `.gitignore` rules, `pytest` auth suite |
| **NFR-02** | **Privacy & Data Minimization** | Zero citizen PII on `PUBLIC` endpoints; EXIF GPS/device metadata stripped from all uploaded images; private `HOUSEHOLD` tickets strictly ACL-gated | `pytest` EXIF metadata check, regex redaction & ACL tests |
| **NFR-03** | **Free-Tier Resource Efficiency** | Backend memory footprint compatible with Render `512 MB` RAM limit (no local ML weights); compressed media payloads `< 150 KB` | Dependency audit (`requirements.txt`), Pillow size assertion tests |
| **NFR-04** | **Persistence & Resilience** | SQLAlchemy `pool_pre_ping=True` for Neon wake-ups; `BYTEA` media immune to ephemeral disk wipes; automatic AI fallback when offline | Mocked DB 503 test, offline/disabled Gemini `pytest` suite |
| **NFR-05** | **Usability & Responsive GIS UX** | Responsive Tailwind CSS v4 interface usable on desktop and mobile viewports with Leaflet `maxBounds` locality lock and clear status feedback | `npm run lint`, `npm run build`, responsive layout review |
| **NFR-06** | **Configurability & Maintainability** | Strictly city-agnostic codebase and seed data; locality coordinates configurable via `.env`; deterministic `pytest` suite passing offline | Grep/review for hardcoded city names, full CI verification gate |
