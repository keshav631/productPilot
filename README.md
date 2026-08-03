# ProductPilot

AI Product Manager SaaS monorepo. Users sign up, create projects from an idea, and generate a structured **Product Plan** via a multi-agent LangGraph pipeline (Groq + Tavily). Plans are stored in MongoDB and shown in a report UI.

**Repository:** [https://github.com/keshav631/productPilot](https://github.com/keshav631/productPilot.git)

---

## Architecture

```
productPilot/
├── frontend/      # React + Vite + Tailwind (JS)
├── backend/       # Node + Express + MongoDB + Firebase Admin
├── ai-service/    # FastAPI + Groq + LangGraph + Tavily
├── .gitignore
└── README.md
```

Each app is independent and can be run separately.

---

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | React, Vite, JavaScript, Tailwind CSS v4, React Router, Axios, Firebase Auth |
| Backend | Express, Mongoose, Firebase Admin, Axios, Helmet, Cors, Morgan |
| AI | FastAPI, Uvicorn, Groq (`llama-3.3-70b-versatile`), LangGraph, Tavily |
| Auth | Firebase Auth (email/password + Google) |
| Database | MongoDB Atlas |

---

## Current Status

**Completed through Step 7.4** (parallel agents + Report Composer).

```
                    Planner
                        │
      ┌─────────────────┼──────────────────┐
      ▼                 ▼                  ▼                 ▼
 Research          Persona          Feature Prioritizer     Roadmap
      │                 │                  │                 │
      └─────────────────┼──────────────────┼─────────────────┘
                        ▼
                Report Composer
                        ▼
                     Reviewer
                        ▼
                 Conditional Router
                        ▼
                       END
```

- Score ≥ 8 → END  
- Score < 8 and `retry_count` < 1 → one Planner improvement cycle, then full parallel chain again

---

## What Has Been Done

### Step 1 — Foundation
- Scaffolded `frontend`, `backend`, and `ai-service`
- Health routes, base folder structure, README, `.gitignore`

### Step 2 — Authentication
- Firebase client auth + `AuthContext` + `ProtectedRoute`
- Backend: `POST /api/auth/verify`, `GET /api/auth/me`
- User upsert in MongoDB

### Step 3 — Project CRUD
- Owner-scoped project APIs
- Dashboard list/create; Project Details edit/delete

### Step 4 — AI Product Plan Generation
- FastAPI `POST /generate-product-plan`
- Backend generate + Report upsert per project
- Delete project also deletes its report

### Step 5 — Prompt Quality + Report UI
- Richer PM prompt; report cards, roadmap timeline, priorities, skeleton/empty states

### Step 6 — LangGraph Core
- **6.1** Planner agent
- **6.2** Reviewer agent (score/feedback only — no rewrite)
- **6.3 / 6.4** Conditional routing + one improvement retry

### Step 7 — Multi-Agent Enrichment
- **7.1** Research Agent + Tavily (intelligent search queries)
- **7.2** Persona Agent (personas, stories, journey)
- **7.3** Feature Prioritizer (MoSCoW) + Roadmap (sprints)
- **7.4** Parallel fan-out of Research / Persona / Feature / Roadmap → Report Composer merge → Reviewer

---

## What's Next / Not Built Yet

| Area | Status |
|------|--------|
| Human-in-the-loop (HITL) | Planned next |
| Review score/feedback in UI | Not started |
| PDF export | Not started |
| Socket.io / notifications | Not started |
| Report versioning | Not started |
| Competitor deep-dive / RAG / vector DB | Not started |
| Production deploy / CI | Not started |
| LangSmith tracing | **Not planned** |
| SQLite checkpointer / memory | **Not planned** |

---

## How to Run (3 terminals)

### 1) AI Service — port 8000

```powershell
cd C:\Users\kesha\Desktop\productPilot\ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
.\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

### 2) Backend — port 5000

```powershell
cd C:\Users\kesha\Desktop\productPilot\backend
npm install
npm run dev
```

### 3) Frontend — port 5173

```powershell
cd C:\Users\kesha\Desktop\productPilot\frontend
npm install
npm run dev
```

App: [http://localhost:5173](http://localhost:5173)

---

## Environment Setup

### `frontend/.env`
- `VITE_FIREBASE_*` (Firebase web config)
- `VITE_API_URL=http://localhost:5000`

### `backend/.env`
- `PORT=5000`
- `MONGODB_URI` (MongoDB Atlas)
- `AI_SERVICE_URL=http://localhost:8000`
- Firebase Admin via `backend/serviceAccountKey.json` (**preferred**, gitignored)

### `ai-service/.env`
**Must be saved to disk** (Ctrl+S) — editor buffer alone fails.

- `GROQ_API_KEY=...`
- `TAVILY_API_KEY=...` (Research uses Tavily; if missing/invalid, research continues with LLM-only fallback)

---

## Key API Map

| Method | Path | Notes |
|--------|------|--------|
| POST | `/api/auth/verify` | Firebase token → upsert user |
| GET | `/api/auth/me` | Current user |
| CRUD | `/api/projects`… | Owner-only project APIs |
| POST | `/api/projects/:id/generate` | Calls AI, upserts report |
| GET | `/api/projects/:id/report` | Fetch saved report |
| POST | `/api/ai/chat` | Test chat proxy |
| POST | AI `:8000/chat` | Direct Groq chat (not LangGraph) |
| POST | AI `:8000/generate-product-plan` | Full LangGraph → `{ report, review }` |

Backend stores **report only**; review is returned by the AI service but not persisted yet.

---

## Frontend Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home |
| `/login`, `/signup` | Public | Auth |
| `/dashboard` | Protected | Projects + AI test card |
| `/projects/:id` | Protected | Project details + generate/report UI |

---

## AI Graph Details

### Report sections (merged into `generatedContent`)

| Source | Fields |
|--------|--------|
| Planner | executiveSummary, problemStatement, targetAudience, coreFeatures, functionalRequirements, nonFunctionalRequirements, mvpScope, roadmap (phases) |
| Research | marketOverview, industryTrends, competitorInsights, businessOpportunities, potentialRisks |
| Persona | primaryPersona, secondaryPersona, userStories, userJourney |
| Features | mustHave, shouldHave, couldHave, wontHave |
| Delivery roadmap | sprint1, sprint2, sprint3, estimatedTimeline |

### Key files

```
ai-service/app/
├── agents/
│   ├── planner.py
│   ├── research.py
│   ├── persona.py
│   ├── feature_prioritizer.py
│   ├── roadmap.py
│   ├── report_composer.py   # merge-only, no LLM
│   └── reviewer.py
├── prompts/
│   ├── research_prompt.txt
│   ├── persona_prompt.txt
│   ├── feature_prompt.txt
│   ├── roadmap_prompt.txt
│   └── reviewer_prompt.txt
├── tools/
│   └── web_search.py
├── graph/
│   └── builder.py
└── state/
    └── product_state.py
```

---

## Design Language

- Neutrals (black / white / gray) with a minimal blue accent
- Fonts: Syne (display) + DM Sans
- Linear / Vercel / Notion-inspired UI
- Components under `components/ui`, `layout`, `projects`, `report`

---

## Known Gotchas

1. **`.env` must be saved to disk** (Ctrl+S) — hit this with both GROQ and TAVILY keys
2. Groq **daily token limit** can return `429` → FastAPI `503` on generate
3. Groq client is recreated if the key in `.env` changes
4. Tavily max query length **400**; Research keeps queries short (≤80) and searches sequentially
5. Port **8000** conflicts / WinError 10013 if multiple uvicorn instances are running
6. Atlas IP whitelist is required for MongoDB
7. Firebase Auth must be enabled in the console
8. Prefer `serviceAccountKey.json` for Firebase Admin SDK (never commit it)

---

## License

Private / personal project unless otherwise stated.
