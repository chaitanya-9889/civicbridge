# 🌉 CivicBridge

**Report once. Prioritize by impact. Close only with proof.**

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Pytest](https://img.shields.io/badge/Pytest-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white)

**CivicBridge** is a full-stack, duplicate-aware civic complaint portal that connects residents reporting local street or household utility issues with municipal departments proving real resolution.

---

## ✨ Core Features

* **Proactive Duplicate Detection:** Surfaces open same-category street issues within 30–50 m on an interactive map so neighbors can **"+1"** instead of filing repeat tickets.
* **Dual-Scope Reporting (`PUBLIC` + `HOUSEHOLD`):** Keeps street issues (potholes, streetlights, drainage, sanitation) on an anonymized public map, while isolating private household utility tickets (tap water, domestic sewer, doorstep waste) to the resident, officer, and admin.
* **Silent Outage Alerts:** Automatically flags an **Urgent Street Outage Alert** for officers when 3+ nearby households report the same utility fault within 50 m.
* **Smart Priority & SLA Tracking:** Ranks tickets by report count, severity, age, and proximity to sensitive landmarks (schools, clinics), with AI-assisted urgency scaling and overdue SLA alerts.
* **Before & After Photo Verification:** Strips EXIF metadata server-side, requires a completion photo before closing a ticket, and lets residents confirm the fix or reopen the issue.
* **Role-Based Workspaces:** Dedicated views for **Citizens** (18+ registry-verified accounts), **Department Officers**, and **System Admins**.

---

## 🛠️ Tech Stack

* **Backend:** Python, FastAPI, SQLAlchemy 2.x, PostgreSQL (Neon), PyJWT, bcrypt, Pillow
* **Frontend:** React (Vite), Tailwind CSS v4, Axios, Leaflet (OpenStreetMap), Recharts
* **AI & Testing:** Google Gemini API (with local fallback), Pytest, Selenium

---

## ⚙️ Quick Start (Local Development)

### 1. Clone the Repo
```powershell
git clone [https://github.com/chaitanya-9889/civicbridge.git](https://github.com/chaitanya-9889/civicbridge.git)
cd civicbridge
```

### 2. Configure Environment
Copy `backend\.env.example` to `backend\.env` and add your Neon `DATABASE_URL` and a `JWT_SECRET_KEY`.
Copy `frontend\.env.example` to `frontend\.env`.

### 3. Run Backend
```powershell
python -m venv .\backend\.venv
.\backend\.venv\Scripts\pip.exe install -r .\backend\requirements.txt
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --port 8000
```
API docs available at `http://localhost:8000/docs`.

### 4. Run Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 5. Run Tests & Checks
```powershell
# Backend tests
.\backend\.venv\Scripts\python.exe -m pytest backend/tests -v

# Frontend lint & build
cd frontend
npm run lint
npm run build
```

---

## 📁 Project Structure

```text
civicbridge/
├── backend/         # FastAPI app, Neon DB session, pilot locality config, pytest suite
├── frontend/        # React + Vite + Tailwind CSS v4 portal
└── docs/            # Engineering documentation & architecture plans
```

---

## 🗺️ Status & Roadmap

* [x] **Block 1:** Monorepo scaffold, Neon DB `/health`, configurable `/locality` bounds, React shell, and project plan
* [ ] **Block 2:** 12-table Neon schema, spatial/AI/SLA/EXIF services, synthetic seeder, and system design docs
* [ ] **Block 3:** Full REST API, JWT RBAC, and complaint lifecycle state machine
* [ ] **Block 4:** Citizen portal (onboarding, map-pin intake, "+1" prompt, tracking & reopen flow)
* [ ] **Block 5:** Officer resolution queue (before/after photo proof) & public community map
* [ ] **Block 6:** Admin Recharts analytics dashboard & SLA escalation alerts
* [ ] **Block 7:** Full pytest boundary suite & Selenium E2E tests
* [ ] **Block 8:** Cloud deployment (Vercel + Render + Neon)