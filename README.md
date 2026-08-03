# ProductPilot

AI Product Manager SaaS monorepo. Users sign up, create projects from an idea, and generate a structured **Product Plan** with Groq + LangGraph. Plans are stored in MongoDB and shown in a polished report UI.

**Repository:** [https://github.com/keshav631/productPilot](https://github.com/keshav631/productPilot.git)

---

## Architecture

```
productPilot/
├── frontend/      # React + Vite + Tailwind (JS)
├── backend/       # Node + Express + MongoDB + Firebase Admin
├── ai-service/    # FastAPI + Groq + LangGraph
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
| AI | FastAPI, Uvicorn, Groq (`llama-3.3-70b-versatile`), LangGraph |
| Auth | Firebase Auth (email/password + Google) |
| Database | MongoDB Atlas |

---

## Current Status

**Completed through Step 6.2** (Planner + Reviewer agents).

```
START → Planner → Reviewer → END
```

---

## What Has Been Done

### Step 1 — Foundation
- Scaffolded `frontend`, `backend`, and `ai-service`
- Health routes, base folder structure, README, `.gitignore`
- No auth / AI / business logic yet

### Step 2 — Authentication
- Firebase client auth + `AuthContext` + `ProtectedRoute`
- Pages: Home, Login, Signup, Dashboard shell
- Backend: `POST /api/auth/verify`, `GET /api/auth/me`, auth middleware
- User model: `firebaseUid`, `name`, `email`, `photoURL`, timestamps
- Flow: Firebase login → ID token → verify → upsert Mongo user → dashboard

### Step 3 — Project CRUD
- Project model: `title`, `description`, `idea`, `status`, `createdBy`
- Owner-scoped APIs: create, list, get, update, delete
- Dashboard list + create modal; Project Details edit/delete
- Validation for title/idea and 401/403/404 handling

### Step 4 — AI Product Plan Generation
- FastAPI: `GET /health`, `POST /chat`, `POST /generate-product-plan`
- Backend proxies AI calls and upserts a Report per project
- Report fields: executive summary, problem statement, audience, features, requirements, MVP scope, roadmap
- Project Details: Generate → save → display; persists on reload
- Deleting a project also deletes its report

### Step 5 — Prompt Quality + Report UI
- Richer Product Manager system prompt (startup-oriented)
- Structured string formats for audience / features / priorities
- Report UI components: cards, roadmap timeline, requirement lists, empty/skeleton states
- Priority badges (High / Medium / Low)

### Step 6.1 — LangGraph Planner
- Replaced direct plan generation with LangGraph
- Single agent graph: `START → Planner → END`
- State: `idea`, `generated_report`
- Prompt + Groq logic live in `app/agents/planner.py`
- `/chat` still uses `groq_service.py` directly (not LangGraph)

### Step 6.2 — LangGraph Reviewer
- Added Reviewer agent (evaluate only — does **not** rewrite the plan)
- Graph: `START → Planner → Reviewer → END`
- State extended with `review_status`, `review_score`, `review_feedback`
- AI response shape:
  ```json
  {
    "report": { "...product plan fields..." },
    "review": {
      "status": "approved",
      "score": 9,
      "feedback": "..."
    }
  }
  ```
- MongoDB still stores **report only**; frontend UI unchanged (no review display yet)

---

## What's Left (Not Built Yet)

| Area | Status |
|------|--------|
| Reviewer results in UI | Not started |
| Conditional edges / revise loops when `needs_improvement` | Not started |
| More LangGraph agents (Research, Persona, Feature Prioritizer, etc.) | Not started |
| Parallel nodes | Not started |
| Human-in-the-loop (HITL) | Not started |
| Checkpointer / memory | Not started |
| LangSmith tracing | Not started |
| RAG / FAISS / vector DB / knowledge base | Not started |
| Report versioning | Not started |
| PDF export | Not started |
| Socket.io / realtime notifications | Not started |
| Competitor analysis, API/DB schema generators | Not started |
| Production deploy (hosting, CI/CD) | Not started |

**Likely next step:** Step 6.3+ (e.g. show review in UI, or conditional revise loop) — not started.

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
Copy from `frontend/.env.example`:

- `VITE_FIREBASE_*` (Firebase web config)
- `VITE_API_URL=http://localhost:5000`

### `backend/.env`
Copy from `backend/.env.example`:

- `PORT=5000`
- `MONGODB_URI` (MongoDB Atlas recommended)
- `AI_SERVICE_URL=http://localhost:8000`
- Firebase Admin via `backend/serviceAccountKey.json` (**preferred**, gitignored) or env vars

### `ai-service/.env`
Copy from `ai-service/.env.example`:

- `GROQ_API_KEY=...` (must be saved to disk)
- `TAVILY_API_KEY=...` (optional; Research Agent uses Tavily web search. If missing/invalid, research continues with LLM-only fallback)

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
| POST | AI `:8000/chat` | Groq chat |
| POST | AI `:8000/generate-product-plan` | LangGraph Planner → Reviewer |

---

## Frontend Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home |
| `/login`, `/signup` | Public | Auth |
| `/dashboard` | Protected | Projects + AI test card |
| `/projects/:id` | Protected | Project details + generate/report UI |

---

## AI Graph (current)

```
START
  ↓
Planner   → creates product plan JSON
  ↓
Reviewer  → scores/feedback only (no rewrite)
  ↓
END
```

Relevant files:

```
ai-service/app/
├── agents/
│   ├── planner.py
│   └── reviewer.py
├── prompts/
│   └── reviewer_prompt.txt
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

1. **`GROQ_API_KEY`** must be saved to disk (editor buffer alone fails)
2. Port **8000** conflicts / WinError 10013 if multiple uvicorn instances are running
3. Atlas IP whitelist is required for MongoDB
4. Firebase Auth must be enabled in the console (`auth/configuration-not-found` otherwise)
5. Prefer `serviceAccountKey.json` for Firebase Admin SDK (never commit it)

---

## License

Private / personal project unless otherwise stated.
