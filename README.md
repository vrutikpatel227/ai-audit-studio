# AI Audit Studio

**Enterprise Website, Source Code, API & Database Auditing Platform**  
*Developed by Vrutik Patel*

**Live Platform:** https://ai-audit-studio.onrender.com/  
**API Docs (Swagger):** https://ai-audit-studio-api.onrender.com/docs

---

## How the System Works

![AI Audit Studio System Architecture](docs/architecture-overview.png)

AI Audit Studio automates security, performance, code quality, SEO, and accessibility testing against websites, uploaded `.zip` source archives, REST/OpenAPI endpoints, and authorized databases—and compiles verified findings into structured **Carbon Obsidian PDF reports**.

### Core Capabilities

- **Live Website & API Security Scanner (`POST /api/v1/audits`)**
  - **Transport & Security Headers:** Verifies HTTPS/TLS enforcement, `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options`.
  - **CORS Misconfiguration Probe:** Tests untrusted `Origin` reflection and wildcard (`*`) policies (`CWE-942`).
  - **Burst Rate-Limit Probe:** Sends consecutive burst requests to detect missing `HTTP 429` throttling (`CWE-770`).
  - **Sensitive Artifact Exposure:** Checks for publicly exposed `/.env`, `/.git/config`, and `/admin` endpoints (`CWE-200`).
  - **Performance, SEO & Accessibility:** Measures server TTFB latency, `gzip/br` compression, `<title>`, `<meta name="description">`, and `<html lang="...">`.
- **Safe ZIP Source Code Auditor (`POST /api/v1/audits/upload-zip`)**
  - Unpacks `.zip` archives safely in memory with ZIP-bomb guards (never executes uploaded code).
  - Scans for `.env` leaks, hardcoded secrets/API keys/passwords (`CWE-798`), `eval`/`exec` (`CWE-95`), `subprocess(..., shell=True)` (`CWE-78`), and `dangerouslySetInnerHTML` (`CWE-79`).
- **Live Audit Monitor & Regression Comparison**
  - Real-time **Live Audit Monitor** (`/audits/live`) with animated scan stages, module scores, and discovered findings feed.
  - **Compare Audits** (`/audits`) to track health score deltas and module regressions between runs.
- **In-Portal PDF Viewer & Downloadable Reports**
  - Auto-generates dark-mode **Carbon Obsidian PDF reports** (`fpdf2`) featuring executive KPI strips, module score tables, severity-sorted bug tables, plain-English explanations, and step-by-step fixes.
  - View PDFs directly inside the portal, open full-screen, or download `.pdf` / `.json` telemetry bundles.
- **Strict Per-User Isolation & Cascade Deletion**
  - Every user has isolated projects, audits, findings, and reports in **Neon PostgreSQL**.
  - Choice-based deletion for individual audits, project folders, and password-verified account deletion (`DELETE /api/v1/account`) with session revocation.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 16 (App Router), TypeScript, React 19, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy 2.0, Pydantic v2, `httpx`, `PyJWT`, `fpdf2` |
| **Database** | Neon PostgreSQL (with `psycopg` / `pg8000` SSL support & local SQLite fallback) |
| **Hosting** | Render (`render.yaml` Blueprint) |

---

## Local Development Setup

### 1. Backend (FastAPI)

```powershell
cd backend
python -m pip install -r requirements.txt
copy .env.example .env
# Add your Neon DATABASE_URL (or leave default for local SQLite)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Run backend integration tests:

```powershell
cd backend
python -m pytest -v
```

### 2. Frontend (Next.js)

```powershell
pnpm install
copy .env.example .env.local
pnpm run dev
```

Open **http://localhost:3000**.

---

## Production Deployment (Neon + Render)

The repository includes [`render.yaml`](render.yaml) for deploying both services on **Render**:
1. **`ai-audit-studio-api`** (Python Web Service, root `backend/`)
   - Env vars: `DATABASE_URL` (Neon PostgreSQL), `SECRET_KEY`, `ALLOW_LOCAL_TARGETS=false`, `CORS_ORIGINS`
2. **`ai-audit-studio`** (Node Web Service, root `.`)
   - Env var: `NEXT_PUBLIC_API_URL=https://<your-api>.onrender.com/api/v1`
