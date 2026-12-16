# BHAN MINDMATRIX — Local Development & Verification Guide

**Official Brand:** BHAN MINDMATRIX  
**Official Tagline:** *Explore. Think. Discover. Grow.*  
**Project Root:** `<project-root>`  
**Baseline Status:** Milestone 10 (Stage 10E) Verified Local Evaluation Setup *(Not Internet-Production-Ready)*

---

## 1. Development Environment Overview

BHAN MINDMATRIX runs locally as a three-package TypeScript npm workspace connected to MongoDB:

| Service / Package | Workspace Name | Default Local URL / Port | Purpose |
|---|---|---|---|
| **Shared Contracts** | `@bhan-mindmatrix/shared` | *(compiled library)* | Shared TypeScript types, 30-game catalogue, 47 seeded curriculum items, avatars, level curve |
| **Backend API Gateway** | `@bhan-mindmatrix/server` | `http://localhost:5001` (`API base: /api/v1`) | Express REST API, JWT/`HttpOnly` auth, scoped RBAC, server grading, `AdaptiveService`, `AnalyticsService` |
| **Frontend Web Portal** | `@bhan-mindmatrix/web` | `http://localhost:3000` | Next.js 14 App Router UI, role portals, reusable `GameEngine`, 6 playable mini-games |
| **MongoDB** | Native `mongod` or Docker | `127.0.0.1:27017` (`db: bhan_mindmatrix`) | Persistent storage across `15` Mongoose collections |

- **Frontend URL:** `http://localhost:3000`
- **Backend URL:** `http://localhost:5001`
- **API Base URL:** `http://localhost:5001/api/v1`
- **Health Check URL:** `http://localhost:5001/api/v1/health`

---

## 2. System Prerequisites & Compatible Versions

- **Node.js:** v20.0.0+ recommended *(verified working on `v22.20.0`)*
- **npm:** v10.0.0+
- **MongoDB:** `7.0` *(native Homebrew `mongodb-community` **or** Docker Desktop)*
- **Python 3:** `3.10+` *(verified on `3.14`; needed only for the 159-test Python suite)*
- **Postman:** Optional *(for manual REST API gateway verification)*

Verify installed runtimes:
```bash
node -v
npm -v
python3 --version
```

---

## 3. Repository Structure

```text
BHAN MINDMATRIX/
├── apps/
│   ├── server/               # Express backend (@bhan-mindmatrix/server)
│   │   ├── src/              # config/, controllers/, middleware/, models/, routes/, scripts/, services/, utils/
│   │   ├── .env.example      # Safe backend environment template
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/                  # Next.js 14 frontend (@bhan-mindmatrix/web)
│       ├── src/              # app/, components/, contexts/, lib/ (api.ts, teacherNormalizers.ts)
│       ├── next.config.js    # Security & CSP headers
│       ├── .env.example      # Safe frontend environment template
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/               # Shared contracts & seeds (@bhan-mindmatrix/shared)
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
├── docs/                     # Architecture, API, schema, testing, deployment, demo guides & screenshots/
├── design-system/            # CSS design tokens, Tailwind config, SVGs, wireframes
├── postman/                  # Postman collection & Local Dev environment JSON
├── prototype/                # Early Phase 3 interactive HTML/JS prototype
├── tests/                    # Adaptive & Teacher normalization JS unit tests + 12 Python regression suites
├── docker-compose.yml        # Optional MongoDB 7.0 container configuration
└── package.json              # Root workspace configuration
```

---

## 4. Installation & Dependency Setup

From `<project-root>`:
```bash
npm install
```
This installs workspace dependencies into the root `node_modules/` and links `@bhan-mindmatrix/shared` to both `server` and `web`.

---

## 5. Environment Configuration (Backend & Frontend)

Never read, copy, commit, or share real `.env` secrets. Always initialize new environments from the committed templates:

```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

### Backend Template Variables (`apps/server/.env.example`)
- **Server & Origins:** `PORT=5001`, `NODE_ENV=development`, `CLIENT_ORIGIN=http://localhost:3000`, `CORS_ORIGIN=http://localhost:3000`, `TRUST_PROXY=false`
- **Database:** `MONGODB_URI=mongodb://localhost:27017/bhan_mindmatrix`
- **JWT & Role Provisioning:** `JWT_SECRET`, `JWT_EXPIRES_IN=1h`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN=7d`, `ADMIN_BOOTSTRAP_KEY`, `TEACHER_INVITE_CODE`, `RESEARCHER_APPROVAL_TOKEN` *(development defaults are allowed when `NODE_ENV=development`; `NODE_ENV=production` rejects missing or default secrets on boot)*
- **Cookies & Rate Limits:** `COOKIE_SAME_SITE=lax`, `COOKIE_SECURE=false`, `RATE_LIMIT_STORE=memory` (`mongodb` uses TTL buckets in `RateLimitBucket`), `RATE_LIMIT_WINDOW_MS=900000`, `RATE_LIMIT_MAX_REQUESTS=100`, `AUTH_RATE_LIMIT_MAX=10`, `TELEMETRY_BATCH_MAX_SIZE=50`
- **Outbound Email (`EmailService`):** `EMAIL_WEBHOOK_URL` and `EMAIL_WEBHOOK_BEARER_TOKEN` are **unconfigured by default locally** (`EMAIL_FROM=no-reply@bhanmatrix.edu`). Password reset and guardian consent endpoints operate in local development mode (surfacing dev verification tokens only when `NODE_ENV=development`) and `/api/v1/health` reports `services.email: "not_configured"`.

### Frontend Template Variables (`apps/web/.env.example`)
- `NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1` *(must match the backend `PORT`)*
- `NEXT_PUBLIC_APP_NAME=BHAN MINDMATRIX`
- `NEXT_PUBLIC_APP_TAGLINE=Explore. Think. Discover. Grow.`
- `NEXT_PUBLIC_TELEMETRY_ENABLED=true`

> **Production Readiness Disclaimer:** The current baseline is verified for local development and capstone evaluation only. It is **not** ready for public internet deployment until real transactional email delivery (`EMAIL_WEBHOOK_URL` / SMTP), production secrets, dynamic SSR CSP nonces (to replace `'unsafe-inline'`), and production-grade rate limiting are provisioned. See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

---

## 6. MongoDB Installation & Startup

BHAN MINDMATRIX supports either a native local MongoDB `7.0` installation or the container defined in [docker-compose.yml](../docker-compose.yml).

- **Native macOS (Homebrew):** Start once via `brew services start mongodb-community` (stores data in `/opt/homebrew/var/mongodb` per `/opt/homebrew/etc/mongod.conf`).
- **Docker Compose (Only if native MongoDB is NOT running):**
  ```bash
  docker compose up -d
  ```

---

## 7. Native MongoDB vs. Docker Compose Port Conflict

Both native `mongod` and `docker-compose.yml` bind **`127.0.0.1:27017`**. Running Docker while native MongoDB already owns port `27017` causes a port-allocation error.

**Always check port `27017` before running `docker compose up -d`:**
```bash
lsof -i :27017 -sTCP:LISTEN
```
- **If `mongod` appears in the output:** Native MongoDB is already running. **Do NOT run `docker compose up -d`.**
- **If nothing appears:** Port `27017` is free; you may start native MongoDB or run `docker compose up -d`.

---

## 8. Database Preservation & Safe Handling of Existing Data

- **Inspect Read-Only Before Seeding:** Check if accounts and questions already exist without altering anything:
  ```bash
  mongosh --quiet mongodb://127.0.0.1:27017/bhan_mindmatrix --eval "({ users: db.users.countDocuments(), questions: db.questions.countDocuments(), sessions: db.gamesessions.countDocuments() })"
  ```
- **Do NOT run `npm run seed` against an existing populated database:** Only run `npm run seed` (`ts-node src/scripts/seed.ts`) once on a fresh, empty database. Historical sessions, `student.demo` XP/progress, and QA states must be preserved.
- **Never delete MongoDB data (`docker compose down -v` or dropping collections) as an initial troubleshooting step.** Diagnose connectivity, ports, or environment config first.

---

## 9. Backend Startup & Verification

Choose either **Development Mode** (TypeScript watch/hot execution) or **Production-Style Mode** (compiled JavaScript artifacts):

### Option A — Development Mode (`ts-node`)
```bash
npm run dev --workspace=@bhan-mindmatrix/server
```

### Option B — Production-Style Start (`node dist/server.js`)
> Build `@bhan-mindmatrix/shared` and `@bhan-mindmatrix/server` first so `dist/` exists:
```bash
npm run build --workspace=@bhan-mindmatrix/shared
npm run build --workspace=@bhan-mindmatrix/server
npm start --workspace=@bhan-mindmatrix/server
```

### Verify Backend Health
```bash
curl -i http://localhost:5001/api/v1/health
```
Expected HTTP `200` JSON includes `"status": "healthy"`, `"services": { "api": "operational", "database": "connected", "email": "not_configured", "rateLimitStore": "memory" }`.  
*(Note: In `NODE_ENV=development`, if MongoDB is unreachable, Express stays alive and logs `[Database Warning] ... Running in resilient mock/offline mode` with `"database": "offline_mock_mode"`; in `NODE_ENV=production`, startup throws a fatal error instead.)*

---

## 10. Frontend Startup & Verification

### Option A — Development Mode (`next dev -p 3000`)
```bash
npm run dev --workspace=@bhan-mindmatrix/web
```

### Option B — Production-Style Start (`next start -p 3000`)
> Build `@bhan-mindmatrix/shared` and `@bhan-mindmatrix/web` (`next build`) first so `apps/web/.next` exists:
```bash
npm run build --workspace=@bhan-mindmatrix/shared
npm run build --workspace=@bhan-mindmatrix/web
npm start --workspace=@bhan-mindmatrix/web
```

### Verify Frontend
Open **`http://localhost:3000`** in Chrome. The root page redirects to **`http://localhost:3000/login`**.

---

## 11. Running Both Services Simultaneously

1. Confirm MongoDB is listening on `127.0.0.1:27017` (`lsof -i :27017 -sTCP:LISTEN`).
2. **Terminal 1 (Backend on `:5001`):** Run `npm run dev --workspace=@bhan-mindmatrix/server` *(or `npm start --workspace=@bhan-mindmatrix/server` after building)*.
3. **Terminal 2 (Frontend on `:3000`):** Run `npm run dev --workspace=@bhan-mindmatrix/web` *(or `npm start --workspace=@bhan-mindmatrix/web` after building)*.

*(Prefer two separate terminals over root `npm run dev` so backend API logs and Next.js compilation logs stay readable and services can be restarted independently.)*

---

## 12. Build Commands for All Workspaces

Always build `@bhan-mindmatrix/shared` first because both `server` and `web` consume `packages/shared/dist`:

```bash
npm run build --workspace=@bhan-mindmatrix/shared
npm run build --workspace=@bhan-mindmatrix/server
npm run build --workspace=@bhan-mindmatrix/web
```
*(Root alias `npm run build` runs `npm run build --workspaces`; explicit ordered workspace commands guarantee `shared` finishes before `server` and `web`.)*

---

## 13. TypeScript Checks

Notice `package.json` does not define standalone `typecheck` scripts (`lint` in `@bhan-mindmatrix/web` runs `next lint`). Run explicit strict `--noEmit` checks across all three `tsconfig.json` files:

```bash
# Prerequisite: ensure packages/shared/dist exists and Next.js .next/types are generated via build
npx tsc --noEmit --project packages/shared/tsconfig.json
npx tsc --noEmit --project apps/server/tsconfig.json
npx tsc --noEmit --project apps/web/tsconfig.json
```

---

## 14. Adaptive Engine & Teacher Normalization Unit Tests

### Adaptive Engine Tests (`tests/adaptive_engine.test.js`)
`tests/adaptive_engine.test.js` imports compiled `apps/server/dist/services/adaptiveService.js`. Ensure `@bhan-mindmatrix/shared` and `@bhan-mindmatrix/server` are built first, then run:

```bash
node tests/adaptive_engine.test.js
```
Expected output: `COMPILED ADAPTIVE UNIT TESTS PASSED: 8/8 groups`.

### Teacher Dashboard Normalization Tests (`tests/teacher_normalizers.test.js`)
`tests/teacher_normalizers.test.js` compiles and tests `apps/web/src/lib/teacherNormalizers.ts` against captured backend payloads (`null` accuracies, empty arrays, insufficient $M_q < 5$ dimensions, omitted narrative fields, percentage conversions, invalid dates, and ObjectId validation). Ensure `@bhan-mindmatrix/shared` is built first, then run:

```bash
node tests/teacher_normalizers.test.js
```
Expected result: `PASS: All 9 Teacher Dashboard normalization test groups passed.`

---

## 15. Python Regression Test Suite

Run all `159` unit, security, analytics formula, and workflow simulation tests:

```bash
python3 -m unittest discover -s tests -v
```
*(Equivalent root script: `npm test`.)*

---

## 16. API Testing Using Postman

1. Open **Postman** and import both files:
   - [postman/BHAN_MINDMATRIX.postman_collection.json](../postman/BHAN_MINDMATRIX.postman_collection.json)
   - [postman/BHAN_MINDMATRIX.postman_environment.json](../postman/BHAN_MINDMATRIX.postman_environment.json)
2. Select environment **`BHAN MINDMATRIX (Local Dev)`** (`baseUrl = http://localhost:5001/api/v1`).
3. Ensure backend `:5001` and MongoDB `:27017` are running.
4. Execute `1. System & Health` → `2. Authentication & Identity -> Login as Student (Capture Token)` (auto-populates `{{authToken}}`) before running protected Student/Game requests. Avoid mutating `student.demo` unnecessarily or clean up synthetic test records afterward.

---

## 17. Demo Account Login Guidance

All five seeded demo roles must sign in on **`http://localhost:3000/login`** *(never `/register`, which rejects public self-registration for Teacher, Researcher, and Admin roles)*:

| Role | Demo Email | Password | Expected Redirect |
|---|---|---|---|
| **Student** | `student.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/student/dashboard` |
| **Parent** | `parent.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/parent/dashboard` |
| **Teacher** | `teacher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/teacher/dashboard` |
| **Researcher** | `researcher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/researcher/workspace` |
| **Admin** | `admin.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/admin/deck` |

- Click **Exit Deck** / **Sign Out** / **Logout** between role tests.
- Keep logins clean: `authRateLimiter` limits `/api/v1/auth/login`, `/register`, and `/consent/request` to **`10` requests per `15` minutes per IP**.
- Full demonstration walkthrough: see [DEMO_GUIDE.md](DEMO_GUIDE.md).

---

## 18. Troubleshooting Common Errors

| Symptom / Error | Likely Cause | Safe Resolution |
|---|---|---|
| **MongoDB connection refused / health shows `"database": "offline_mock_mode"`** | Native `mongod` or Docker MongoDB is not running on `:27017`, or `MONGODB_URI` is wrong. | Check `lsof -i :27017 -sTCP:LISTEN` and verify `apps/server/.env` has `MONGODB_URI`. Start native `mongod` (`brew services start mongodb-community`) or Docker if free. **Do not wipe DB files.** |
| **Port `27017` already in use (`docker compose up -d` fails)** | Native `mongod` already owns `127.0.0.1:27017`. | Skip `docker compose up -d` and connect directly to the active native MongoDB instance. |
| **Port `5001` already in use (`EADDRINUSE`)** | Another backend server instance is running on `:5001`. | Inspect `lsof -i :5001 -sTCP:LISTEN` and stop only the duplicate server process cleanly before restarting. |
| **Port `3000` already in use (`EADDRINUSE`)** | Another Next.js dev/start server is listening on `:3000`. | Inspect `lsof -i :3000 -sTCP:LISTEN` and stop the old web process cleanly. |
| **Frontend loads `/login` but shows network error / `Unable to connect`** | Backend `:5001` is stopped or `NEXT_PUBLIC_API_URL` mismatches `PORT` / `CLIENT_ORIGIN`. | Confirm `curl http://localhost:5001/api/v1/health` returns `200`, verify `apps/web/.env` sets `NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1`, and rebuild web if changed for `npm start`. |
| **Missing environment variables / Production startup crash (`[Configuration Error]`)** | Missing `.env` file, or `NODE_ENV=production` started with dev fallback secrets. | Copy `.env.example` templates for local `NODE_ENV=development`; for production rehearsal, supply non-default secrets and explicit `CORS_ORIGIN`. |
| **HTTP `429 RATE_LIMIT_EXCEEDED` on `/auth/login`** | Exceeded `10` requests in `15` minutes (`AUTH_RATE_LIMIT_MAX=10`). | Wait for window expiry, or cleanly restart the local dev backend process (`MemoryStore` resets on restart). |
| **Student stuck on `/pending-consent`** | Under-16 student registered without guardian consent verified (`status: "pending_consent"`), and local email delivery is not configured. | Click **Request Verification Link** on `/pending-consent` and open the development verification link shown on screen (`/consent/verify?token=...`). |
| **TypeScript or build failures (`Cannot find module '@bhan-mindmatrix/shared'` or `.next/types`)** | `packages/shared` was not built before `server`/`web`, or `web` checked before `next build`. | Run builds in order: `shared` → `server` → `web`, then re-run `npx tsc --noEmit`. |
| **Stale Next.js UI or runtime chunk error after code changes** | Running `npm start` against an outdated `apps/web/.next` build. | Stop Next.js, run `npm run build --workspace=@bhan-mindmatrix/shared && npm run build --workspace=@bhan-mindmatrix/web`, and restart `npm start --workspace=@bhan-mindmatrix/web`. |

---

## 19. Security & Environment-Secret Precautions

- Never commit `.env`, `.env.local`, or `*.env` files ([.gitignore](../.gitignore) excludes them while keeping `*.env.example`).
- Never paste `JWT_SECRET`, `JWT_REFRESH_SECRET`, or role provisioning keys into documentation, screenshots, or chat logs.
- Use synthetic throwaway test emails (`@example.com` or `.internal`) when testing `/register`, `/pending-consent`, and `/forgot-password`.
- Review [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) before any non-local hosting: external email webhook/SMTP configuration, strong rotated secrets, dynamic SSR CSP nonces (`'unsafe-inline'` removal), and Redis rate limiting are required outside local development.

---

## 20. Safe Shutdown & Restart Procedures

1. **Stop Frontend & Backend:** Press `Ctrl + C` in the Backend and Frontend terminals.
2. **Restart Cleanly (if code changed):**
   - For dev mode: re-run `npm run build --workspace=@bhan-mindmatrix/shared` if `packages/shared` changed, then restart `npm run dev --workspace=@bhan-mindmatrix/server` / `web`.
   - For production-style mode: rebuild (`shared` → `server` → `web`) before running `npm start`.
3. **Database Shutdown (Optional):**
   - **Recommended locally:** Leave native `mongod` running cleanly in the background.
   - **If using Docker MongoDB:** Run `docker compose down` *(**without** `-v`)* so named volume `bhan_mindmatrix_mongodb_data` preserves all data.
