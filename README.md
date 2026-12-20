# CineVerse Intelligence

**AI-Powered Cinematic Universe Research, Analysis & Creation Platform**

CineVerse Intelligence is a full-stack web application built for both **audiences** (exploring interconnected franchises, timelines, character webs, and continuity notes) and **creators** (planning private original cinematic universes with automated continuity auditing and multi-agent structural guidance).

---

## 1. Technology Stack

- **Frontend (`client/`)**: React 19, Vite 6, Tailwind CSS v4, React Router v7, `@xyflow/react` (React Flow v12), Recharts, Axios, Lucide Icons
- **Backend (`server/`)**: Node.js (ESM), Express 4, Zod validation, JWT authentication, `bcryptjs`, Helmet, CORS, Rate Limiting
- **Database**: MongoDB + Mongoose (14 collections) with an automatic, clearly labeled **in-memory fallback store** when MongoDB is offline locally
- **AI Multi-Agent Architecture**: Backend-only `MasterOrchestratorAgent` delegating to 7 specialised agents (`Gemini` / `OpenAI` REST adapter via env vars, or transparent `demo-grounded` mode strictly grounded in stored records)

---

## 2. Folder Structure

```text
.
├── package.json                  # Root convenience scripts
├── .env.example                  # Environment configuration template
├── README.md
├── server/
│   └── src/
│       ├── index.js              # Bootstraps DB, seeding & HTTP server
│       ├── app.js                # Express app & route mounting
│       ├── config/               # env.js, db.js
│       ├── models/               # 14 Mongoose schemas + provenance sub-schema
│       ├── data/                 # Verified starter dataset & memory fallback
│       ├── services/             # dataService, llmProvider, analyticsService
│       ├── agents/               # Master Orchestrator + 7 specialist agents
│       ├── middleware/           # auth (JWT + RBAC), validate (Zod), errorHandler
│       ├── controllers/          # Modular REST controllers
│       ├── routes/               # Express route definitions
│       └── scripts/seed.js       # Idempotent MongoDB seeder
└── client/
    └── src/
        ├── api/client.js         # Axios instance with JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/           # Sidebar, Topbar, Layout, Modal, UniverseGraphCanvas, etc.
        └── pages/                # All 10 modules + detail & auth views
```

---

## 3. Database Collections (14)

`Users`, `Universes`, `Movies`, `Series`, `Characters`, `Events`, `StoryArcs`, `Relationships`, `Timelines`, `ResearchSources`, `ContinuityIssues`, `CreatorProjects`, `AIConversations`, `AgentTasks`.

Every domain record retains `verificationStatus`, `canonStatus`, `confidenceLevel`, and `sources` metadata.

---

## 4. Installation & Running Locally

### Prerequisites
- Node.js 20+ (tested on Node 26)
- Optional: MongoDB running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### Steps

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (or `server/.env`) and update values as needed.

3. **Optional — Seed MongoDB explicitly:**
   *(The server also auto-seeds on startup if MongoDB is connected and empty.)*
   ```bash
   npm run seed
   ```

4. **Run backend API (port 5000):**
   ```bash
   npm run dev:server
   ```

5. **Run frontend dev server (port 5173):**
   ```bash
   npm run dev:client
   ```

6. **Build frontend for production:**
   ```bash
   npm run build
   ```

### Demo Creator Account
- **Email:** `creator@cineverse.ai`
- **Password:** `CineVerse123!`

*(Admin demo account: `admin@cineverse.ai` / `CineVerse123!`)*

---

## 5. Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5000` | Express server port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cineverse_intelligence` | MongoDB connection string |
| `JWT_SECRET` | dev fallback | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiry |
| `AI_GATEWAY_API_KEY` | `""` | Vercel AI Gateway key for live `ToolLoopAgent` (`ai@7.1.15`, backend-only; OIDC works automatically on Vercel) |
| `AI_GATEWAY_MODEL` | `google/gemini-3.8-flash` | AI Gateway model ID (`provider/model`) for `ToolLoopAgent` |
| `LLM_PROVIDER` | `none` | Optional legacy fallback: `gemini`, `openai`, or `none` (backend-only) |
| `LLM_API_KEY` | `""` | Optional legacy API key (never sent to frontend) |
| `LLM_MODEL` | provider default | Optional legacy model override |

> **Transparency Note:** When `LLM_API_KEY` is empty, CineVerse runs in **demo-grounded** mode — responses are synthesized strictly from stored database records without contacting external AI models or live web sources. When MongoDB is unreachable, the app runs in **demo-memory** mode and flags this clearly in the UI header and `/api/health`.

---

## 6. Key API Routes

- `GET /api/health` — Storage mode & AI runtime status
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/profile`
- `GET /api/dashboard` — Dashboard stats, chart data & trending topics
- `GET /api/universes`, `POST /api/universes`, `GET /api/universes/:idOrSlug/overview`, `GET /api/universes/:idOrSlug/graph`
- `GET /api/movies`, `/api/series`, `/api/characters`, `/api/characters/:id`, `/api/events`, `/api/story-arcs`, `/api/relationships`, `/api/sources`, `/api/continuity-issues`
- `GET /api/timelines?universe=mcu&type=chronological|release|event`
- `PATCH /api/continuity-issues/:id` — Triage (`open | confirmed | disputed | resolved`)
- `GET /api/ai/agents`, `POST /api/ai/chat`, `GET /api/ai/conversations`
- `POST /api/agents/sdk-agent` — Direct Vercel AI SDK v7 `ToolLoopAgent` endpoint (uses 6 database tools + `Output.object()`)
- `POST /api/agents/{research|timeline|character|connections|continuity|story|creator}`
- `GET /api/lab/universes/:idOrSlug/analysis`
- `GET/POST /api/creator/projects`, `GET/PATCH/DELETE /api/creator/projects/:id`, plus `/movies`, `/characters`, `/storylines`, `/events`, `/relationships`, `/continuity-check`

---

## 7. Production Deployment (Render / Railway)

The Express backend automatically serves the compiled React frontend (`client/dist`) when present, so the entire full-stack app deploys as a single service using the included `render.yaml` Blueprint.

### Deploy on Render
1. Push this repo to GitHub (public).
2. Go to [Render](https://render.com) → **New** → **Blueprint** (or **Web Service**) and connect this repository.
3. Build command: `npm --prefix server install && npm --prefix client install && npm --prefix client run build`
4. Start command: `npm --prefix server start`
5. Set optional environment variables (`MONGODB_URI` for persistent MongoDB Atlas storage, `JWT_SECRET`, and `LLM_PROVIDER`/`LLM_API_KEY` for live LLM agents). Without `MONGODB_URI`, the live app boots cleanly in transparent `demo-memory` mode with the verified starter dataset.

