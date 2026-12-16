# BHAN MINDMATRIX

**Official Tagline:** *Explore. Think. Discover. Grow.*  
**Classification:** Final-Year Engineering Capstone Project  
**Status:** Milestone 10 (Stage 10E) Complete — Verified Local Demonstration & Evaluation Baseline

---

## 1. Project Introduction & Objectives

**BHAN MINDMATRIX** is an intelligent, gamified cognitive learning, interest discovery, and adaptive educational platform built as a TypeScript monorepo. Rather than reducing learning to simple quiz scores, the platform separates **Performance**, **Engagement**, **Interest Discovery**, and **Improvement** across five stakeholder roles (`Student`, `Parent`, `Teacher`, `Researcher`, and `Admin`) while enforcing strict non-diagnostic disclosures and child-privacy safeguards.

### Core Objectives
1. Capture disaggregated problem-solving latency and immutable behavioral telemetry without overwriting prior failed attempts.
2. Execute transparent, auditable, rule-based difficulty adaptation (`ADAPT-01` through `ADAPT-04`) bounded to single-tier transitions (`Tier 1` to `Tier 5`).
3. Enforce role-scoped access control (`RBAC`) and guardian-consent governance aligned with DPDP Act 2023 (Section 9) and US COPPA principles.
4. Preserve statistical validity via $M_q \ge 5$ distinct-question evidence thresholds, processing-speed exclusion from cognitive indicators, and $k \ge 5$ pseudonymized cohort exports.

---

## 2. Problem Statement & Proposed Solution

### Problem Statement
Conventional educational quiz platforms often conflate speed with mastery, overwrite incorrect retry histories, expose answer keys to browser clients, present uncalibrated scores on tiny sample sizes, and fail to distinguish *how well* a learner solved a task from *whether* they chose to explore it voluntarily.

### Proposed Solution
BHAN MINDMATRIX addresses these gaps through:
- **Server-Side Grading & Question Sanitization:** Authoritative solutions, explanations, and answer-revealing metadata (such as Body Mapper `targetRegion`) are stripped before API responses leave the server; attempts are graded exclusively server-side with compound uniqueness guards (`studentId`, `sessionId`, `questionId`, `attemptNumber`).
- **Disaggregated Timing & Immutable Ledgers:** Active interaction duration, initial response latency, idle pauses, and hint viewing duration are logged separately in append-only `Attempt` and `BehaviourEvent` collections.
- **Deterministic Adaptive Engine:** A documented rule engine (`AdaptiveService`) logs every tier change and scaffolding recommendation into `AdaptiveDecision` audit records.
- **Non-Diagnostic & Sample-Size Guardrails:** Cognitive ability indicators exclude speed, withhold composite scores when $M_q < 5$ distinct challenges have been completed, and display prominent non-diagnostic educational disclaimers across Student, Parent, Teacher, and Researcher views.

---

## 3. Key Features & Capabilities

- **Multi-Role Platform:** Five authenticated portals with server-enforced scoped authorization guards (`requireRole`, `requireParentOfChild`, `requireTeacherOfClass`, `requireStudentInClass`, `requireResearcherOfStudy`).
- **Reusable Game Runtime (`GameEngine`):** Handles session initialization, pause/resume timing, 3-level progressive hints, inline submission retry/error recovery, telemetry batching, and atomic `+25 XP` session completion bonuses.
- **Authoritative XP & Progression Separation:** Student XP (`+50` first-attempt correct, `+25` retry correct, `+25` session completion bonus) is credited atomically by `GameController`; daily/weekly `Mission` and `Achievement` `xpAwarded` values explicitly record **milestone badge metadata only** (`xpCreditedToBalance: false`).
- **Guardian Consent Lifecycle:** Underage learners (`7-9`, `10-12`, `13-15`) enter `pending_consent` status with 72-hour verification tokens, `/pending-consent` resend requests, `/consent/verify` activation, and immediate suspension/token-revocation upon guardian consent withdrawal.
- **Hardened Gateway & Transport Controls:** HTTP `403 CORS_ORIGIN_FORBIDDEN` origin rejection, HSTS/frame/XSS/CSP security headers, refresh-token rotation with token-family reuse detection, and configurable `MemoryStore` or MongoDB TTL (`RateLimitBucket`) distributed rate limiting.

---

## 4. Technology Stack

| Layer | Technologies Used (Verified in Workspace Packages) |
|---|---|
| **Frontend** | Next.js `14.2` (App Router), React `18.3`, TypeScript `5.4`, Tailwind CSS `3.4`, Framer Motion `11.2`, Lucide React |
| **Backend API** | Node.js (v20+ / tested v22.20), Express `4.19`, TypeScript `5.4`, Morgan, Cookie-Parser |
| **Database** | MongoDB `7.0` with Mongoose `8.4` ODM (`15` schemas with compound unique & TTL indexes) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`, `HttpOnly` cookie + Bearer header), `bcryptjs` (salt rounds `12`), Helmet, CORS, `express-rate-limit` (`memory` or MongoDB TTL store) |
| **Adaptive Engine** | Deterministic rule-based TypeScript service (`AdaptiveService`) implementing `ADAPT-01`–`ADAPT-04` |
| **Testing & QA** | Python `unittest` (`159` architecture/security/analytics tests), compiled Node.js unit suites (`tests/adaptive_engine.test.js` `8/8` groups; `tests/teacher_normalizers.test.js` `9/9` groups), Chrome DevTools Protocol (CDP) E2E scripts, Postman collection |

---

## 5. System Architecture Overview

```text
+-------------------------------------------------------------------+
|               Next.js 14 Web Client (localhost:3000)              |
|  AuthContext | Role Portals (Student/Parent/Teacher/Research/Admin)|
|  GameEngine (Hints, Timers, Error UI) + 6 Interactive Mini-Games  |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST (JSON + HttpOnly JWT)
                                  v
+-------------------------------------------------------------------+
|            Express API Gateway & Engine (localhost:5001)          |
|  Helmet + CORS (403) + RateLimit (Memory / MongoDB TTL) + RBAC    |
|  Auth | Student | Game (Grading/XP) | Parent | Teacher | Admin    |
|  AdaptiveService (ADAPT-01..04) | AnalyticsService | EmailService |
+---------------------------------+---------------------------------+
                                  | Mongoose 8 ODM
                                  v
+-------------------------------------------------------------------+
|                  MongoDB (bhan_mindmatrix :27017)                 |
|  15 Collections: Users, StudentProfiles, Questions, GameSessions, |
|  Attempts, AdaptiveDecisions, BehaviourEvents, Missions,          |
|  Achievements, ConsentRecords, AuditLogs, Classes, Tokens, Limits |
+-------------------------------------------------------------------+
```

---

## 6. Monorepo Folder Structure

```text
BHAN MINDMATRIX/
├── apps/
│   ├── server/                   # Express REST API, auth, grading, adaptive & analytics services
│   │   ├── src/
│   │   │   ├── config/           # Environment & production secret validation
│   │   │   ├── controllers/      # Route controllers (auth, student, game, parent, teacher, researcher, admin)
│   │   │   ├── middleware/       # JWT auth, scoped RBAC guards, rate-limit stores, error handler
│   │   │   ├── models/           # 15 Mongoose schemas (Attempt, GameSession, Question, AdaptiveDecision, etc.)
│   │   │   ├── routes/           # 8 Express routers mounted under /api/v1
│   │   │   ├── scripts/          # Development database seed script (seed.ts)
│   │   │   ├── services/         # AdaptiveService, AnalyticsService, StudentProgressionService, EmailService
│   │   │   └── utils/            # Password hashing (bcrypt 12) & refresh-token family manager
│   │   ├── .env.example
│   │   └── package.json
│   └── web/                      # Next.js 14 App Router multi-role web portal
│       ├── src/
│       │   ├── app/              # Pages: /login, /register, /onboarding, /pending-consent, /consent/verify,
│       │   │                     # /suspended, /forgot-password, /student/*, /parent/*, /teacher/*,
│       │   │                     # /researcher/workspace, /admin/deck
│       │   ├── components/       # UI primitives, GameEngine + 6 games, role dashboard sections
│       │   ├── contexts/         # AuthContext & DashboardTabContext
│       │   └── lib/              # Typed REST client (api.ts) & Teacher normalizers (teacherNormalizers.ts)
│       ├── next.config.js        # Security headers & CSP configuration
│       ├── .env.example
│       └── package.json
├── packages/
│   └── shared/                   # @bhan-mindmatrix/shared types, 30-game catalogue, avatars, levels, seeds
│       ├── src/
│       └── package.json
├── docs/                         # Technical specifications, testing report, deployment & demo guides
│   └── screenshots/              # 35 verified 1440×900 Chrome UI screenshots (all 5 roles, consent & auth)
├── design-system/                # CSS tokens, Tailwind preset, SVGs (brand/worlds), wireframes
├── postman/                      # REST gateway collection & local dev environment
├── prototype/                    # Early Phase 3 standalone HTML/CSS/JS interactive prototype
├── tests/                        # 12 Python unittest modules (159 checks) + Node unit suites (adaptive & teacher normalizers)
├── docker-compose.yml            # Optional MongoDB 7.0 local container definition
├── package.json                  # npm workspaces root scripts
├── PROJECT_PROGRESS.md           # Milestone 0–10 progress & verification ledger
└── CHANGELOG.md                  # Chronological revision ledger
```

*(Root symlinks also mirror key specification files directly into the workspace root for convenience.)*

---

## 7. Six Playable Mini-Games & Capabilities

| Mini-Game (`slug`) | Subject World | UI Mechanic & Verified Capabilities |
|---|---|---|
| **Pattern Detective** (`pattern-detective`) | Math Universe | Visual number-sequence reasoning (`RuleType` cues + candidate value tiles); progressive 3-level hints; **full 5-tier adaptive testing verified**. |
| **Experiment Predictor** (`experiment-predictor`) | Science Explorer | Scientific scenario cards with single-choice hypothesis formulation and server-graded outcomes. |
| **Robot Maze** (`robot-maze`) | Code Galaxy | Grid obstacle puzzle with command queue (`MOVE_FORWARD`, `TURN_LEFT`, `TURN_RIGHT`, plus dynamic Tier-3 `REPEAT_2X` loop button) and step execution. |
| **Body Mapper** (`body-mapper`) | Bio World | Multi-organ anatomical cavity slotting (`thoracic`/`abdominal`) with server-sanitized question payloads (`targetRegion` stripped before transport). |
| **Map Navigator** (`map-navigator`) | Discovery Planet | Coordinate/bearing waypoint route selection with inline error handling and hint scaffolding. |
| **Tangram Quest** (`tangram-quest`) | Creative Studio | Multi-piece 90° rotational silhouette assembly (`{ [pieceId]: { rotation } }`) graded server-side by normalized target angles. |

---

## 8. Six Playable Games vs. 24 Catalogue Modules

`GAME_CATALOGUE` in [packages/shared/src/constants.ts](packages/shared/src/constants.ts) defines **30 curriculum games** across the **6 Subject Worlds**:
- **6 Playable Representative Modules (1 per world):** Implemented end-to-end with interactive React UI, backend grading rules, telemetry logging, and seeded questions.
- **24 Additional Catalogue Modules:** Represented in `GAME_CATALOGUE` and World Hub cards (`isPlayable: false`) as locked planned curriculum placeholders; they are **not** playable mini-games.

### Question Bank Depth Disclosure
Seeded pools total **47 questions** in [packages/shared/src/constants.ts](packages/shared/src/constants.ts) with uneven tier coverage:
- **Pattern Detective:** `20` questions (`4` per tier across `Tier 1` through `Tier 5`) — supports complete 5-tier adaptive progression.
- **Experiment Predictor (`6`):** `Tier 1` (`4`), `Tier 2` (`1`), `Tier 3` (`1`).
- **Robot Maze (`6`):** `Tier 1` (`4`), `Tier 2` (`1`), `Tier 3` (`1`).
- **Body Mapper (`5`), Map Navigator (`5`), Tangram Quest (`5`):** `Tier 1` (`4`), `Tier 2` (`1`) each.

Complete 5-tier adaptive progression is **only** backed by question depth on **Pattern Detective**; the other five modules verify lower-tier gameplay, hints, grading, and Tier 1 → Tier 2/3 transitions only.

---

## 9. Adaptive Learning Rules & Progression

`AdaptiveService` evaluates **eligible first attempts (`attemptNumber === 1`) scoped strictly to `currentTier`** (up to a rolling window of `5`), excluding the current attempt from latency baselines:

1. **`ADAPT-02` (`ADAPT_RULE_02_DE_ESCALATE`):** `3` consecutive incorrect first attempts at tier $k > 1$ → **decrease by 1 tier** (floored at `Tier 1`).
2. **`ADAPT-04` (`ADAPT_RULE_04_FLUENCY_PRACTICE`):** $\ge 4$ first attempts at tier $k$, rolling accuracy $\ge 90\%$, $\ge 4$ prior valid timing samples, and `activeInteractionTimeMs` $> Q_3$ ($75\text{th}$ percentile) → **hold tier $k$** and flag fluency practice.
3. **`ADAPT-01` (`ADAPT_RULE_01_ESCALATE`):** $\ge 4$ first attempts at tier $k < 5$ with rolling accuracy $\ge 80\%$ → **escalate by +1 tier** (capped at `Tier 5`).
4. **`ADAPT-03` (`ADAPT_RULE_03_HINT_SCAFFOLD`):** Triggered only if Rules 1–3 do not fire when `hintsUsedCount > 0` **or** active response time exceeds $1.5\times$ the median of $\ge 5$ prior valid samples → **maintain tier $k$** and activate scaffolding feedback.
5. **Default:** Maintain current tier (`ADAPT_RULE_DEFAULT_MAINTAIN`).

Every session starts at the student's previous completed session `endingTier` for that game (default `Tier 1`), ignoring untrusted client tier parameters.

---

## 10. Platform Roles & Scoped Permissions

| Role | Portal Route | Verified Capabilities & Boundaries |
|---|---|---|
| **Student** | `/student/dashboard` *(+ `/onboarding`, `/worlds`, `/missions`, `/progress`, `/avatar`)* | Plays 6 mini-games, customizes starter/level-unlocked avatars, tracks gameplay XP and daily/weekly missions (`M_q >= 5` radar gating on `/progress`). Blocked if `pending_consent` or `suspended`. |
| **Parent** | `/parent/dashboard` | Scoped strictly via `requireParentOfChild` (`403` for unlinked students); reviews child accuracy vs. voluntary exploration, separated pacing, healthy usage metrics, and guardian controls. |
| **Teacher** | `/teacher/dashboard` | Scoped via `requireTeacherOfClass` and `requireStudentInClass` (`403` on unassigned classes/students); views class roster, $M_q \ge 5$ skill profiles, non-deficit support alerts, and print-ready class reports. |
| **Researcher** | `/researcher/workspace` | Scoped via `requireResearcherOfStudy`; accesses study-pseudonymized cohort metrics (`HMAC-SHA256`), hourly fuzzed timestamps, zero PII, and $k \ge 5$ gated CSV/JSON dataset exports. *(Defaults to synthetic IRB benchmark datasets where live study cohorts are unseeded.)* |
| **Admin** | `/admin/deck` | Views live system vitals, MongoDB status, attempt/adaptive ingestion stats, DPDP/COPPA compliance overview, immutable `AuditLog`, and user `active` ↔ `suspended` governance (blocks self-suspension and consentless student reactivation). |

---

## 11. Installation & Prerequisites

- **Node.js:** v20+ recommended (verified on `v22.20`) and **npm** v10+
- **MongoDB:** MongoDB `7.0` (native local daemon or Docker Desktop)
- **Python 3:** Required only if running the `unittest` regression suite (`159` tests)

```bash
npm install
```

---

## 12. Environment Configuration

Copy the safe templates (never commit or expose live `.env` files):

```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

- **Backend (`apps/server/.env.example`):** Defines `PORT` (`5001`), `NODE_ENV` (`development`), `CLIENT_ORIGIN` / `CORS_ORIGIN` (`http://localhost:3000`), `TRUST_PROXY`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`, `ADMIN_BOOTSTRAP_KEY`, `TEACHER_INVITE_CODE`, `RESEARCHER_APPROVAL_TOKEN`, `COOKIE_SAME_SITE`, `COOKIE_SECURE`, `RATE_LIMIT_STORE` (`memory` locally, `mongodb` in production), `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`, `AUTH_RATE_LIMIT_MAX`, `EMAIL_WEBHOOK_URL`, `EMAIL_WEBHOOK_BEARER_TOKEN`, and `EMAIL_FROM`.
- **Frontend (`apps/web/.env.example`):** Defines `NEXT_PUBLIC_API_URL` (`http://localhost:5001/api/v1`), `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_TAGLINE`, and `NEXT_PUBLIC_TELEMETRY_ENABLED`.

When `NODE_ENV=production`, `apps/server/src/config/index.ts` fails fast unless non-default JWT secrets ($\ge 32$ chars, distinct), non-default role provisioning keys, `MONGODB_URI`, and explicit non-wildcard `CORS_ORIGIN`/`CLIENT_ORIGIN` values are supplied.

---

## 13. MongoDB Startup & Seed Warning

### Starting MongoDB
- **Docker option (only when native `mongod` is NOT already running):**
  ```bash
  docker compose up -d
  ```
- **Port `27017` Conflict Warning:** If native MongoDB (e.g., Homebrew `mongodb-community`) is already running on `localhost:27017`, do **not** run `docker compose up -d`—both will contend for port `27017`. Use the active native instance directly.

### Database Seeding
Only run on an empty database (`seed.ts` populates the 5 demo accounts, Grade 7 classroom, and 47 initial questions if `questions` is empty):
```bash
npm run seed
```
*(Do not re-run unnecessary seeds against an initialized database holding historical session data.)*

---

## 14. Development Startup Commands

Run in two separate terminals from repository root:

```bash
# Terminal 1 — Express Backend API (http://localhost:5001)
npm run dev --workspace=@bhan-mindmatrix/server

# Terminal 2 — Next.js Frontend (http://localhost:3000)
npm run dev --workspace=@bhan-mindmatrix/web
```

- **Health Check:** `curl http://localhost:5001/api/v1/health`
- **Web Portal:** `http://localhost:3000` (auto-redirects to `/login`)

---

## 15. Production Build & TypeScript Commands

Build workspaces in dependency order (`shared` → `server` → `web`):

```bash
npm run build --workspace=@bhan-mindmatrix/shared
npm run build --workspace=@bhan-mindmatrix/server
npm run build --workspace=@bhan-mindmatrix/web
```

Run strict TypeScript type-checks across all packages:

```bash
npx tsc --noEmit --project packages/shared/tsconfig.json
npx tsc --noEmit --project apps/server/tsconfig.json
npx tsc --noEmit --project apps/web/tsconfig.json
```

Start the compiled production rehearsal servers (`2` terminals):

```bash
# Terminal 1 — Compiled Node.js API (dist/server.js)
npm start --workspace=@bhan-mindmatrix/server

# Terminal 2 — Compiled Next.js Server (port 3000)
npm start --workspace=@bhan-mindmatrix/web
```

---

## 16. Testing Commands & Verified Coverage

```bash
# Adaptive Engine compiled rule tests (8 test groups)
node tests/adaptive_engine.test.js

# Teacher Dashboard data-contract normalization unit tests (9 test groups)
node tests/teacher_normalizers.test.js

# Full Python regression, security, analytics & contract suite (159 tests)
python3 -m unittest discover -s tests -v
# (Equivalent root alias: npm test)
```

### Verified Baseline Results (Milestone 10 — Stage 10E + Teacher Contract Repair)
- **Workspace Builds & Strict TypeScript Checks:** Passed (`0` errors; `24/24` Next.js App Router routes built).
- **Adaptive Unit Suite (`tests/adaptive_engine.test.js`):** `8/8` rule groups passing (`ADAPT-01`–`ADAPT-04`, Tier 1/5 clamps, 1-step invariants).
- **Teacher Normalization Suite (`tests/teacher_normalizers.test.js`):** `9/9` test groups passing (`apps/web/src/lib/teacherNormalizers.ts` validated against real backend payloads, `null` accuracies/dates, insufficient $M_q < 5$ dimensions, empty arrays, and non-ObjectId rejection).
- **Python Regression Suite (`python3 -m unittest discover -s tests -v`):** `156/159` passing (`0` errors; `3` static UI copy string-matching assertions in `tests/test_phase_8_teacher_dashboard.py` — `test_06`, `test_07`, and `test_09` — fail because they check pre-refactor fallback strings inside `ClassSkillsSection.tsx` and `ClassExplorationSection.tsx`).
- **Chrome DevTools Production E2E:** Verified against compiled `next start` + `dist/server.js`: all 6 playable games, `RobotMaze` Tier-3 `REPEAT_2X`, `/onboarding`, `/pending-consent` + `/consent/verify`, mission metadata disclosure, all 5 authenticated roles (including all 7 repaired Teacher dashboard tabs and View Progress modal with zero `class_demo_7a` or `400 INVALID_ID` requests), `/login` guards, CORS `403`, MongoDB rate-limit buckets, and cross-role/cross-user `403` isolation.

> **Telemetry Distinction:** All demonstration and test datasets in this repository represent **synthetic QA/capstone telemetry**—not clinical evaluations or longitudinal real-world school trials.

---

## 17. Demo Account Credentials & Walkthrough

Matches [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md). Sign in on **`http://localhost:3000/login`** *(do not use `/register` for Teacher, Researcher, or Admin roles)* with password **`DemoPassword123!`**:

| Role | Demo Email | Password | Landing Route |
|---|---|---|---|
| **Student** | `student.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/student/dashboard` |
| **Parent** | `parent.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/parent/dashboard` |
| **Teacher** | `teacher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/teacher/dashboard` |
| **Researcher** | `researcher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/researcher/workspace` |
| **Admin** | `admin.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/admin/deck` |

*(Note: `authRateLimiter` defaults to `10` requests per `15` minutes per IP across `/auth/login`, `/auth/register`, and `/auth/consent/request` in local defaults.)*

---

## 18. Documentation Index

| Document | Purpose |
|---|---|
| [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md) | Step-by-step demonstration script, accounts, and feature summary |
| [docs/LOCAL_DEVELOPMENT_GUIDE.md](docs/LOCAL_DEVELOPMENT_GUIDE.md) | Local prerequisites, environment setup, and terminal workflow |
| [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Production environment matrix, security headers, and deployment blockers |
| [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) | Complete milestone progression and verification ledger |
| [CHANGELOG.md](CHANGELOG.md) | Chronological change history |
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional and non-functional specifications |
| [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md) | System topology and architectural contracts |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Collection models, indexes, and relationships |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Verified REST endpoint contracts under `/api/v1` |
| [docs/GAME_CATALOGUE.md](docs/GAME_CATALOGUE.md) | 30-game cognitive skill specification across 6 Subject Worlds |
| [docs/ADAPTIVE_ENGINE.md](docs/ADAPTIVE_ENGINE.md) | Deterministic `ADAPT-01`–`ADAPT-04` engine & guardrail rules |
| [docs/EVENT_TRACKING_SPECIFICATION.md](docs/EVENT_TRACKING_SPECIFICATION.md) | Disaggregated timing & micro-interaction event spec |
| [docs/ANALYTICS_ARCHITECTURE.md](docs/ANALYTICS_ARCHITECTURE.md) | 4-level analytics pipeline and role reporting topology |
| [docs/ANALYTICS_DATA_DICTIONARY.md](docs/ANALYTICS_DATA_DICTIONARY.md) | Raw telemetry and derived analytics schemas |
| [docs/ANALYTICS_FORMULAS.md](docs/ANALYTICS_FORMULAS.md) | Performance, Engagement, Interest, Improvement, and Radar formulas |
| [docs/ANALYTICS_PRIVACY.md](docs/ANALYTICS_PRIVACY.md) | De-identification rules, $k \ge 5$ gating, and statutory caveats |
| [docs/CHILD_PRIVACY_AND_COMPLIANCE.md](docs/CHILD_PRIVACY_AND_COMPLIANCE.md) | DPDP Act 2023 Section 9 & COPPA design alignment |
| [docs/UI_UX_GUIDELINES.md](docs/UI_UX_GUIDELINES.md) | Color tokens, typography, and role-tier visual hierarchy |
| [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) | Executed test suites, E2E verification, and tier-coverage disclosures |
| [postman/BHAN_MINDMATRIX.postman_collection.json](postman/BHAN_MINDMATRIX.postman_collection.json) | Importable Postman REST test collection |

---

## 19. Current Limitations & Production-Readiness Considerations

**This application is verified as a capstone demonstration and local evaluation baseline—it is NOT yet ready for public internet production deployment until the following external/architectural dependencies are resolved:**

1. **External Outbound Email Delivery Required:** Guardian consent verification emails and password-reset emails rely on `EmailService` dispatching to an external HTTPS transactional mail relay (`EMAIL_WEBHOOK_URL` + `EMAIL_WEBHOOK_BEARER_TOKEN`) or integrating an SMTP transport driver such as `nodemailer` with verified SPF/DKIM/DMARC records. When unconfigured, `/api/v1/health` reports `services.email: "not_configured"` and no outbound mail is sent (`devResetToken` / `devVerificationToken` are disabled when `NODE_ENV=production`).
2. **CSP `'unsafe-inline'` Requirement:** [apps/web/next.config.js](apps/web/next.config.js) retains `'unsafe-inline'` in `script-src` and `style-src` because Next.js 14 statically prerendered App Router bundles inject inline hydration scripts/styles; removing `'unsafe-inline'` requires migrating to per-request dynamic SSR nonces via Next.js middleware.
3. **Partial Question-Bank Tier Depth:** Only *Pattern Detective* has 5-tier coverage (`20` questions); the other five playable modules contain `5`–`6` lower-tier questions (`Tiers 1–2` or `1–3`).
4. **24 Planned Catalogue Placeholders:** Only 6 of the 30 catalogue modules are playable implementations.
5. **Provisioning UI Scope:** New `Teacher` and `Researcher` accounts cannot be created from `/admin/deck` UI (Admin UI governs status transitions only); elevated registration relies on seeded accounts or API provisioning with matching `TEACHER_INVITE_CODE` / `RESEARCHER_APPROVAL_TOKEN`.
6. **High-Throughput Rate Limiting:** `MongoRateLimitStore` (`RATE_LIMIT_STORE=mongodb`) supports multi-instance deployment using TTL buckets, while high-traffic production deployments should swap in a Redis store.
7. **Repository Screenshot Coverage (`docs/screenshots/`):** The repository contains **35** genuine `1440×900` Chrome screenshots under [docs/screenshots/](docs/screenshots/) spanning authentication, Student/Parent/Teacher/Researcher/Admin portals, and consent/recovery states. Active Student gameplay captures for *Pattern Detective* and *Tangram Quest* are intentionally omitted from that folder so passive capture scripts do not insert new `GameSession` rows for `student.demo`.

---

## 20. Project Status & Future Improvements

- **Current State:** All 10 roadmap milestones through Stage 10E are complete and backed up (`bhan-mindmatrix-source-baseline.tar.gz` and `bhan_mindmatrix_db.archive.gz`).
- **Planned Future Work:**
  1. Provision a transactional email provider (`EMAIL_WEBHOOK_URL` or SMTP driver) and Redis-backed rate-limit store for live hosting.
  2. Refactor static Next.js routes to dynamic nonce middleware to eliminate CSP `'unsafe-inline'`.
  3. Expand seeded curriculum banks to full 5-tier depth for *Experiment Predictor*, *Robot Maze*, *Body Mapper*, *Map Navigator*, and *Tangram Quest*, then implement the remaining 24 catalogue modules.
  4. Add classroom-scale empirical evaluation studies and Admin UI educator/researcher provisioning workflows.
