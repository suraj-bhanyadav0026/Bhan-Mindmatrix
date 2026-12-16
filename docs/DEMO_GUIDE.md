# BHAN MINDMATRIX — Final Demonstration & Evaluation Walkthrough Guide

> **Official Product:** BHAN MINDMATRIX (*"Explore. Think. Discover. Grow."*)  
> **Classification:** Final-Year Engineering Capstone Demonstration Script  
> **Target Audience:** Project Examiners, Faculty Reviewers, Technical Interviewers, Handover Engineers  
> **Baseline Version:** Milestone 10 (Stage 10E Completed)

---

## 1. Project Introduction & Demonstration Objectives

**BHAN MINDMATRIX** is an interactive educational assessment, interest discovery, and rule-based adaptive learning web platform built on a TypeScript monorepo (`apps/web`, `apps/server`, `packages/shared`) backed by MongoDB.

During a live demonstration, the presenter should prove five core engineering claims:
1. **Multi-Role Isolation & Child Privacy:** Five role portals (`Student`, `Parent`, `Teacher`, `Researcher`, `Admin`) protected by JWT `HttpOnly` cookies, scoped RBAC middleware (`403` on unauthorized cross-user or cross-role access), and COPPA / DPDP guardian-consent gating.
2. **Telemetry Integrity & Server-Side Security:** Answers, explanations, and answer-revealing metadata (`targetRegion`) are stripped before questions reach the browser; grading happens exclusively server-side with compound attempt uniqueness and disaggregated timing capture.
3. **Explainable Rule-Based Adaptation:** Difficulty progression follows audited `ADAPT-01`–`ADAPT-04` rules bounded by `±1` tier steps and `Tier 1`–`Tier 5` bounds, persisted in `AdaptiveDecision`.
4. **Decoupled Analytics & Statistical Guardrails:** Speed is excluded from cognitive skill scores, indicators below $M_q < 5$ distinct challenges intentionally display **Insufficient Data**, gameplay XP (`xpTotal`) is separated from milestone metadata (`Milestone Pts`), and researcher exports enforce $k \ge 5$ pseudonymization with zero PII.
5. **Honest Operational Disclosures:** Non-diagnostic disclaimers, synthetic telemetry disclosures, and explicit documentation of local limitations (e.g., unconfigured outbound email relay and partial tier depth outside Pattern Detective).

---

## 2. System Prerequisites & Startup Instructions

### Prerequisites
- **Node.js:** v20+ recommended (verified on `v22.20`) and **npm** v10+
- **MongoDB:** `7.0` (native daemon on `localhost:27017` **or** Docker Desktop)
- **Browser:** Google Chrome (or Chromium-based browser) on `1280×800`+ viewport

### Environment Setup (Skip if Already Configured)
Only copy environment templates on a clean workstation (never expose `.env` contents on screen during evaluation):
```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

### Step 1: Verify MongoDB (Native vs. Docker Conflict Warning)
> **IMPORTANT — Port `27017` Conflict Rule:**  
> Check whether native MongoDB (for example, Homebrew `mongodb-community`) is already running on port `27017` before running Docker:
> ```bash
> lsof -i :27017 -sTCP:LISTEN
> ```
> - **If native `mongod` is already listening:** **Do NOT run `docker compose up -d`**, as Docker and native `mongod` will conflict on port `27017`. Leave native `mongod` running.  
> - **If port `27017` is free and you use Docker:** Run `docker compose up -d` from `<project-root>`.

### Step 2: Install, Build & Verify Seed State
```bash
# Install dependencies (if node_modules is missing)
npm install

# Seed ONLY on an empty database (skip if demo accounts and questions already exist)
# npm run seed

# Build workspace packages in order (required before npm start)
npm run build --workspace=@bhan-mindmatrix/shared
npm run build --workspace=@bhan-mindmatrix/server
npm run build --workspace=@bhan-mindmatrix/web
```
> **Preserve Historical Data:** Do not re-run `npm run seed` blindly if you want to preserve accumulated `student.demo` telemetry for review.

### Step 3: Start Backend & Frontend (Two Terminals)
**Recommended for Evaluation (Compiled Production Builds Locally):**
```bash
# Terminal 1 — Compiled Express API Gateway (http://localhost:5001)
npm start --workspace=@bhan-mindmatrix/server

# Terminal 2 — Compiled Next.js Web Portal (http://localhost:3000)
npm start --workspace=@bhan-mindmatrix/web
```
*(Alternative Development Hot-Reload Mode: substitute `run dev` for `start` in both terminals.)*

---

## 3. Application URLs & Health Verification

Verify both services before opening Chrome:

| Service / Endpoint | URL | Expected Verification Output |
|---|---|---|
| **Backend Health Probe** | `http://localhost:5001/api/v1/health` | HTTP `200`: `status: "healthy"`, `services.api: "operational"`, `services.database: "connected"`, `services.email: "not_configured"` (locally), `services.rateLimitStore: "memory"` (or `"mongodb"` when configured) |
| **Frontend Entry** | `http://localhost:3000/` | Animated landing splash that auto-redirects to `/login` after `1.5s` |
| **Login Portal** | `http://localhost:3000/login` | Role-tabbed login screen (Student / Parent / Teacher / Researcher / Admin) |
| **Registration** | `http://localhost:3000/register` | Public self-registration for `Student` and `Parent` accounts |

---

## 4. Seeded Synthetic Demo Account Credentials

All five accounts created by [apps/server/src/scripts/seed.ts](../apps/server/src/scripts/seed.ts) use password **`DemoPassword123!`** in the local demo environment:

| Role | Email | Password | Authorized Portal Route |
|---|---|---|---|
| **Student** | `student.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/student/dashboard` |
| **Parent** | `parent.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/parent/dashboard` |
| **Teacher** | `teacher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/teacher/dashboard` |
| **Researcher** | `researcher.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/researcher/workspace` |
| **Admin** | `admin.demo@bhanmindmatrix.internal` | `DemoPassword123!` | `/admin/deck` |

> **Security Disclosure:** These are synthetic local demonstration credentials only; public deployments must replace all passwords and secrets.

---

## 5. Correct Login Procedure & Role-Based Redirects

### Critical Rules for Live Presenters
1. **Always use `/login` (NEVER `/register`) for seeded `Teacher`, `Researcher`, and `Admin` accounts.**  
   Public `/register` rejects `teacher` and `researcher` without backend invite/IRB secrets (`"Teacher accounts require an approved educational invitation code or administrator provisioning"` / `"Researcher accounts require an approved IRB/institutional token or administrator provisioning"`), and `/register` intentionally does not render invite-token inputs or create `Admin` accounts.
2. **Watch the Login Rate Limiter:** `authRateLimiter` allows **`10` requests per `15` minutes per IP** across `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, and `POST /api/v1/auth/consent/request`. Avoid typos or rapid repeated logouts/logins; with `5` roles in one walkthrough, clean logins stay well inside the `10`-request budget.
3. **Sign Out Cleanly Between Roles:** Always click **Exit Deck** (Student) or **Sign Out** / **Logout** (Parent, Teacher, Researcher, Admin) so the `HttpOnly` `bhan_access_token` cookie is cleared cleanly.
4. **Role Redirect Truth:** On `/login`, the role tabs update the button label (`Sign In as <ROLE>`), while the actual post-login route (`/student/dashboard`, `/parent/dashboard`, `/teacher/dashboard`, `/researcher/workspace`, `/admin/deck`, `/pending-consent`, or `/suspended`) is enforced strictly from the user's authoritative `role` and `status` returned by `POST /api/v1/auth/login`.

---

## 6. Student Registration & Guardian Consent Workflow

*(Use a fresh throwaway synthetic email such as `demo.minor.<timestamp>@example.com` so you do not alter `student.demo`.)*

1. **Open `/register`:**
   - Keep **Student** selected, select an underage bracket (**Ages 7–9**, **Ages 10–12**, or **Ages 13–15**), and enter a Guardian Email (COPPA & DPDP under-16 rule).
   - Submit **Create STUDENT Account**.
   - **Expected Result:** Account is created with `status: "pending_consent"`, gameplay APIs are blocked, and Chrome redirects to **`/pending-consent`**.
2. **Demonstrate `/pending-consent` Resend Flow:**
   - Explain to examiners: **outbound SMTP/email delivery is not configured in the local demo environment** (`GET /api/v1/health` confirms `email: "not_configured"`), so no real email leaves the machine.
   - Click **Request Verification Link** (calls `POST /api/v1/auth/consent/request`), which generates a 72-hour `ConsentRecord` token (`AuditLog`: `GUARDIAN_CONSENT_REQUESTED`) and, strictly in `development` mode, surfaces **`Open Consent Verification Page →`** (`/consent/verify?token=...`). *(In `NODE_ENV=production`, dev tokens are hidden.)*
3. **Approve Consent on `/consent/verify`:**
   - Follow the link (or paste the token on `/consent/verify`).
   - **Expected Result:** Calls `GET /api/v1/auth/consent/verify/:token`, marks `ConsentRecord` as `granted`, transitions the student `User` from `pending_consent` to **`active`**, and displays **Account Activated** with a link to **`/login`**.
4. **Verify Active Login & Consent Withdrawal (Optional):**
   - Sign in as the newly activated synthetic student on `/login` → lands on `/student/dashboard`.
   - Explain that `POST /api/v1/auth/consent/withdraw` (callable by verified Parent or Admin) immediately marks consent `revoked`, suspends the account (`status: "suspended"` → `/suspended` redirect), and revokes all active JWT refresh tokens.

---

## 7. Student Onboarding & Command Deck Walkthrough

### Part A — Onboarding (`/onboarding`)
- When a newly registered active (`16+`) student signs up, `/register` routes directly to `/onboarding`; any signed-in active student can also open `http://localhost:3000/onboarding`.
- Walk through the 3 steps:
  1. **Step 1 (`Choose Your Explorer Avatar`):** Picks from canonical free avatars in `AVATAR_CATALOGUE`.
  2. **Step 2 (`What Do You Love Learning?`):** Toggles one or more of the 6 Subject Worlds (`math`, `science`, `code`, `bio`, `discovery`, `creative`).
  3. **Step 3 (`Enter the Command Deck`):** Dispatches `PUT /api/v1/auth/onboarding`, validates `avatarId` & world slugs server-side, saves `preferredWorlds` and `onboardingCompleted: true` to `StudentProfile`, refreshes `AuthContext`, and navigates to **`/student/dashboard`**.

### Part B — Student Command Deck, Worlds, Missions & Avatar
1. **`/student/dashboard` (Command Deck):** Point out Explorer XP level bar, daily streak counter, active daily missions, recent telemetry activity feed, and all **6 Subject Worlds** cards.
2. **`/student/missions` (Mission Center):** Toggle **Daily Missions** and **Weekly Campaigns**.
   - **Mandatory Presenter Explanation:** Point to the **`+N Milestone Pts`** pill and subtitle note—explain clearly that mission & achievement `xpAwarded` fields record **milestone metadata only** (`xpCreditedToBalance: false`), whereas spendable **`StudentProfile.xpTotal`** and `level` are credited exclusively from verified gameplay attempts (`+50 XP` first-attempt correct, `+25 XP` retry correct) and `+25 XP` session completion bonuses.
3. **`/student/avatar` (My Explorer):** Show free starter avatars (`astronaut-cyan`, `astro-violet`, `fox-amber`, `owl-purple`, `sprout-green`, `robot-blue`) alongside level-gated unlockables (`dragon-fire` Level 3, `unicorn-magic` Level 5, `phoenix-gold` Level 7, `star-legend` Level 10) validated server-side via `PUT /api/v1/student/profile/avatar` (`403 AVATAR_LOCKED` if locked).
4. **`/student/worlds` & `/student/worlds/[slug]`:** Show all 6 worlds; click into any world (e.g., `/student/worlds/math`) to show **1 active playable representative module** next to the **24 locked curriculum placeholders** across the 30-game catalogue.

---

## 8. Six Playable Mini-Games & Actual Capabilities

Open each playable game via its World Hub or `/student/play/<slug>`:

| World | Game (`Route`) | Seeded Pool & Tiers | Verified UI & Server Mechanics |
|---|---|---|---|
| **Math Universe** | **Pattern Detective** (`/student/play/pattern-detective`) | **`20` questions (`4` per tier across `Tier 1–5`)** | Complete 5-tier adaptive pool; missing element node + 4 numeric tiles; progressive 3-level hints; server-graded numeric comparison. |
| **Science Explorer** | **Experiment Predictor** (`/student/play/experiment-predictor`) | **`6` questions (`T1: 4`, `T2: 1`, `T3: 1`)** | Laboratory hypothesis prompt with candidate scientific outcomes; scalar option-ID grading. |
| **Code Galaxy** | **Robot Maze** (`/student/play/robot-maze`) | **`6` questions (`T1: 4`, `T2: 1`, `T3: 1`)** | 2D grid bot/battery/obstacle view + command queue (`Forward`, `Turn Left`, `Turn Right`). **Dynamic `Repeat 2x` (`REPEAT_2X`) block appears whenever `availableCommands` permits it (such as Tier 3 question `rm-q3-t3`)**, matching exact command sequence evaluation. |
| **Bio World** | **Body Mapper** (`/student/play/body-mapper`) | **`5` questions (`T1: 4`, `T2: 1`)** | Multi-organ assignment dropdowns across cavities (`thoracic`, `abdominal`). Server explicitly strips `content.parts[].targetRegion` from `GET /questions` payloads so targets never leak to DevTools. |
| **Discovery Planet** | **Map Navigator** (`/student/play/map-navigator`) | **`5` questions (`T1: 4`, `T2: 1`)** | Compass bearing/coordinate mission instructions with trajectory route buttons and inline error banner recovery on submission failure. |
| **Creative Studio** | **Tangram Quest** (`/student/play/tangram-quest`) | **`5` questions (`T1: 4`, `T2: 1`)** | **Rotation-based controls** (click each colored shape's degree button to rotate in `90°` increments: `0° → 90° → 180° → 270°`), NOT coordinate drag-and-drop; server validates normalized angle equivalence per piece. |

> **Honest Scope Note:** Only **Pattern Detective** has seeded `Tier 4` and `Tier 5` items (`20` questions total). Do not claim complete five-tier question coverage for the other five games.

---

## 9. Adaptive Learning Demonstration (`Pattern Detective`)

Use **Pattern Detective** (`/student/play/pattern-detective`) with DevTools **Network** tab open (inspect `POST /api/v1/games/session/:sessionId/attempt`) to demonstrate:

1. **First-Attempt Accuracy vs. Retries (`attemptNumber`):**
   - Submit a wrong answer first → server stores immutable `Attempt` (`attemptNumber: 1`, `isCorrect: false`, `0 XP`), displays **Learning Scaffold Active** feedback modal with **Retry Question** (second correct attempt awards `+25 XP` rather than `+50 XP`, preserving first-attempt accuracy history).
2. **Tier Escalation (`ADAPT-01`):**
   - Answer `4` consecutive Tier 1 questions correctly on first attempt (`attemptNumber === 1`, accuracy `100% ≥ 80%`).
   - **Expected Result:** `adaptiveEvaluation.ruleId = "ADAPT_RULE_01_ESCALATE"`, badge steps from `Tier 1` → **`Tier 2`**, and Question 5 fetches a Tier 2 question (`Rule: Geometric Factor (x3)`).
3. **Hints & Scaffolding (`ADAPT-03`):**
   - Open `Hint (0/3)` before answering on an eligible step (`hintsUsedCount > 0`), or take $> 1.5\times$ the median of `>= 5` prior valid response times at the current tier (hesitation detection).
   - **Expected Result:** Tier stays unchanged (`actionTaken: "scaffold_practice"` / `ADAPT_RULE_03_HINT_SCAFFOLD`) and progressive scaffolding cues activate without skipping tiers.
4. **Fluency Practice Hold (`ADAPT-04`) & De-Escalation (`ADAPT-02`):**
   - Explain from `AdaptiveService` (`tests/adaptive_engine.test.js` `8/8` verified groups): if a student achieves $\ge 90\%$ accuracy over $\ge 4$ Tier-$k$ first attempts with $\ge 4$ prior valid timings **but** `activeInteractionTimeMs` exceeds the 75th percentile ($Q_3$), `ADAPT_RULE_04_FLUENCY_PRACTICE` holds the tier and flags `fluencyPracticeRecommended: true` instead of escalating. Conversely, `3` consecutive incorrect Tier-$k$ first attempts ($k > 1$) trigger `ADAPT_RULE_02_DE_ESCALATE` (`-1` tier, floored at `Tier 1`).
5. **Session Completion & Carry-Over:**
   - Complete the final question (**Complete Mission**) → `POST /complete` awards single idempotent **`+25 XP`** completion bonus; subsequent sessions for the same game automatically start at the prior session's `endingTier`.

---

## 10. Student Learning Profile & Insufficient-Data Safeguards

Navigate to **`/student/progress`**:
- **Disaggregated Metrics:** Show First-Attempt Accuracy, Independent Success, Median Active Pace (`Decoupled from skill`), and Hint Usage.
- **8-Dimension Cognitive Radar (`M_q >= 5` Gated):**
  - Dimensions with $\ge 5$ distinct challenges display normalized formative indicators; dimensions with $< 5$ distinct challenges intentionally display **`Insufficient Data (<n>/5)`** and alert **`Insufficient Data (M_q < 5)`**.
  - **Key Examiner Talking Point:** Explain that **Insufficient Data** is an **intentional statistical reliability safeguard**, never an error or broken chart—preventing noisy profiling on sparse student data, paired with explicit non-diagnostic disclosures.
- **Milestone Badges Grid:** Displays unlocked vs. locked badges clearly labeled with **`+N Milestone Pts`** metadata.

---

## 11. Parent Dashboard Walkthrough (`/parent/dashboard`)

Sign in as **`parent.demo@bhanmindmatrix.internal` / `DemoPassword123!`**. Explain that all data is scoped server-side via `requireParentOfChild` (`403` for unlinked children) and reflects synthetic demonstration/seeded telemetry:

Walk through **all 5 tabs** in [ParentNavbar.tsx](../apps/web/src/components/parent/ParentNavbar.tsx):
1. **Overview:** Child selector (`Aarav Bhan`), XP/level/streak summary, recent activities, unlocked milestones.
2. **Learning Progress:** Disaggregated first-attempt vs. final accuracy, separated pacing card (speed strictly excluded from cognitive ability scores), $M_q \ge 5$ gated formative bars, and statutory non-diagnostic disclosure.
3. **Exploration & Interests:** Exploration breadth ($B_{\text{explore}}$), voluntary play ratio, per-world voluntary plays/replays, normalized enjoyment ratings, and explicit disclaimer that **time spent ≠ true interest**.
4. **Healthy Usage:** Daily active minutes distribution, time-of-day engagement, and neutral non-pathologizing guidance (no deficit labels).
5. **Guardian Controls:** Shows child consent record status (explicitly noting seeded synthetic placeholder consent notice), session focus reminder selector (`30m` / `45m` / `60m`), voluntary feedback toggle, weekly digest toggle saved via `POST /api/v1/parent/child/:studentId/controls`.

Click **Sign Out** (top right) when finished.

---

## 12. Teacher Classroom Console Walkthrough (`/teacher/dashboard`)

Sign in on `/login` as **`teacher.demo@bhanmindmatrix.internal` / `DemoPassword123!`**:
Select **`Grade 7-A STEM Explorers`** (`requireTeacherOfClass` / `requireStudentInClass` guard all endpoints). Walk through **all 7 tabs** in [TeacherNavbar.tsx](../apps/web/src/components/teacher/TeacherNavbar.tsx):
1. **Overview:** Active classroom KPIs (enrolled learners, completed sessions, distinct challenges, independent mastery), recent classroom activity, milestones.
2. **Class Analytics:** Class accuracy & independence distributions vs. distinct challenges completed (`Subject World Accuracy`). **Weekly Class Progression** explicitly shows **`Weekly Trend Unavailable`** because the backend analytics endpoint aggregates cumulative totals rather than weekly time-series buckets.
3. **Skill Profile:** Formative skill distributions gated by $M_q \ge 5$ distinct challenges per cognitive skill, with processing speed (`Median Active Pacing`, `IQR`) strictly separated from ability.
4. **Students:** Enrolled student roster (`Attempt Accuracy`, `Independence`, `Trend`, `Last Activity`) with individual **View Progress** drill-down modal (shows an explicit unavailable notice when narrative `supportNotes` are not supplied by the backend).
5. **Support Alerts:** Pedagogical support suggestions framed in **non-deficit language** (no "slow learner" or diagnostic labels).
6. **Exploration:** Classroom multi-world exploration breadth across the 6 Subject Worlds (`Total`, `Completed`, `Voluntary` counts; notes explicitly that per-world replay counts are not aggregated on this classroom endpoint).
7. **Class Report:**
   - **Accurate Scope Note:** Displays a formatted, **print-ready Class Educational Progress Report** featuring **`Print / Save PDF`** via browser printing (`window.print()`). There is no backend PDF/CSV export endpoint on Teacher Report, and narrative **`pedagogicalSummary`** / **`recommendations`** sections explicitly display unavailable states when omitted by the backend.

Click **Sign Out** when finished.

---

## 13. Researcher Workspace Walkthrough (`/researcher/workspace`)

Sign in on `/login` as **`researcher.demo@bhanmindmatrix.internal` / `DemoPassword123!`**:
Explain that the Researcher Workspace enforces study-protocol scoping (`requireResearcherOfStudy`), explicit **`Synthetic Telemetry`** labeling, clean mathematical typography ($N$, $S$, $A$, $M_q$, $k \ge 5$, $B_{\text{explore}}$), and strict PII exclusion.

Walk through **all 7 tabs** in [ResearcherNavbar.tsx](../apps/web/src/components/researcher/ResearcherNavbar.tsx):
1. **Overview:** Active IRB protocol switcher (`IRB-2026-MM-084`), sample summary KPIs ($N$, $S$, $A$, $M_q$), study-scoped `HMAC-SHA256` pseudonymization & anonymity caveats.
2. **Cohort Analytics:** Aggregate cohort accuracy, independence, and timing distributions.
3. **Cognitive Research:** Eight formative research dimensions enforcing $M_q \ge 5$ threshold withholding below 5 distinct challenges.
4. **Subject Worlds:** Multi-world exploration breadth ($B_{\text{explore}}$) and enjoyment normalization.
5. **Longitudinal Trajectory:** Pseudonymous subject trajectory table (no raw user IDs, names, or emails).
6. **Reports & Export:** Real backend dataset exporter (`POST /api/v1/researcher/study/:studyId/reports/export`) supporting JSON/CSV preview while enforcing **$k \ge 5$ minimum cohort gating** against small-group differencing attacks.
7. **Governance & Audit:** Study access audit trail (`AuditLog` visibility).

Click **Sign Out** when finished.

---

## 14. Administrator Control Deck Walkthrough (`/admin/deck`)

Sign in on `/login` as **`admin.demo@bhanmindmatrix.internal` / `DemoPassword123!`**:
Confirm the green **`LIVE PRODUCTION TELEMETRY`** status pill (confirming live `/admin/*` MongoDB metrics rather than demonstration fallback).

Walk through **all 5 tabs** in [AdminNavbar.tsx](../apps/web/src/components/admin/AdminNavbar.tsx):
1. **Overview & Vitals:** Connected MongoDB health status, process uptime/memory, user counts by role/status, game sessions, total attempts, and unsupported OS/APM telemetry transparency notices.
2. **Ingestion & Adaptive:** 24-hour attempt velocity, world distribution, `BehaviourEvent` volume, and `AdaptiveDecision` action distribution.
3. **User Management:** Filter users by email, role, or status; demonstrate safety rules:
   - Admin row shows **`Self (Protected)`** (API also blocks self-suspension with `400 SELF_SUSPENSION_PROHIBITED`).
   - Reactivating a student without verified `granted` `ConsentRecord` is rejected (`400 CONSENT_REQUIRED_FOR_ACTIVATION`).
   - **Important Boundary:** The Admin UI manages status governance (`active` ↔ `suspended`) and does **not** include a form to create new `Teacher` or `Researcher` accounts.
4. **Security Logs:** Paginated immutable `AuditLog` entries (`LOGIN_SUCCESS`, `ADMIN_LISTED_USERS`, blocked role/child/class/study access attempts).
5. **DPDP / COPPA Compliance:** Consent status summary (`granted` / `pending` / `revoked`), statutory frameworks, and revocation log audit.

---

## 15. Security, Privacy & Consent Verification Demos

If examiners request live security verification in Chrome / terminal:
1. **Route Guard Redirects:** Open an Incognito tab and visit `/student/dashboard`, `/parent/dashboard`, `/teacher/dashboard`, `/researcher/workspace`, or `/admin/deck` unauthenticated → redirects to `/login`.
2. **No Question Solution Leak:** In Chrome DevTools Network tab during gameplay, inspect `GET /api/v1/games/body-mapper/questions` or `pattern-detective/questions` → `solution`, `explanation`, and `targetRegion` are absent.
3. **Disallowed CORS Rejection (`403`):**
   ```bash
   curl -i -H "Origin: https://unapproved.example.com" http://localhost:5001/api/v1/health
   ```
   Returns HTTP **`403` (`CORS_ORIGIN_FORBIDDEN`)** with no `Access-Control-Allow-Origin` header.
4. **Password Reset Recovery (`/forgot-password`):** Submit an email → issues single-use 15-minute SHA-256 token (`devResetToken` shown only in `development`, explaining outbound mail is disabled locally).
5. **Suspended Account Lock (`/suspended`):** Suspended users are blocked at login (`403 ACCOUNT_SUSPENDED`) and routed to `/suspended`.

---

## 16. Expected Demonstration Summary Matrix

| Demo Stage | Route / Command | Key Proof Shown to Examiner |
|---|---|---|
| **Health & Startup** | `GET /api/v1/health` | MongoDB connected, honest email=`not_configured`, active `rateLimitStore` |
| **Role Authentication** | `/login` (5 seeded roles) | Authoritative server role routing, `HttpOnly` cookie session, clean logout |
| **Consent Compliance** | `/register` → `/pending-consent` → `/consent/verify` | Underage account gated until token verification; resend & expiration audited |
| **Onboarding** | `/onboarding` | Canonical avatar + world preferences saved via `PUT /api/v1/auth/onboarding` |
| **Mini-Games** | `/student/worlds` → 6 playable games | Server grading, hints, Tangram 90° rotation, Robot Maze `REPEAT_2X`, no answer leaks |
| **Adaptive Engine** | `/student/play/pattern-detective` | `ADAPT-01` Tier 1 → Tier 2 escalation after ≥80% first-attempt window, carry-over |
| **Guardrails** | `/student/progress` | $M_q < 5$ Insufficient Data lock, speed excluded, Gameplay XP vs. Milestone Pts |
| **Parent & Teacher** | `/parent/dashboard`, `/teacher/dashboard` | Scoped child/class RBAC (`403`), non-deficit alerts, print-ready Class Report |
| **Researcher & Admin** | `/researcher/workspace`, `/admin/deck` | `HMAC-SHA256` pseudonyms, $k \ge 5$ exports, `LIVE PRODUCTION TELEMETRY`, immutable logs |

---

## 17. Known Limitations & Troubleshooting

| Topic / Issue | Cause & Accurate Explanation | Resolution / Workaround During Demo |
|---|---|---|
| **"Teacher/Researcher accounts require invitation/IRB token"** | Presenter clicked **`/register`** instead of **`/login`**. Public self-registration forbids elevated roles without secret tokens. | Switch to **`http://localhost:3000/login`** and use `teacher.demo@bhanmindmatrix.internal` or `researcher.demo@bhanmindmatrix.internal`. |
| **HTTP `429 RATE_LIMIT_EXCEEDED` on `/auth/login`** | Exceeded `authRateLimiter` budget (`10` requests per `15` min per IP) in `development` memory store. | Wait for window reset, or restart the local demo backend server process cleanly between rehearsals. |
| **Password reset / consent email never arrives in inbox** | Local environment has no `EMAIL_WEBHOOK_URL` / SMTP transport configured. | Expected behavior: demonstrate the `development`-only verification link/token surfaced on `/pending-consent` and `/forgot-password`. |
| **`docker compose up -d` fails on port `27017`** | Native Homebrew `mongod` is already listening on `127.0.0.1:27017`. | Do not start Docker MongoDB when native `mongod` is running. |
| **Other 5 games do not climb to Tier 4–5** | Only *Pattern Detective* has 20 seeded items across Tiers 1–5; the other 5 games hold 5–6 Tier 1–2/3 items. | Use *Pattern Detective* for multi-tier adaptive demonstrations and present the other 5 modules for mechanic diversity. |
| **Teacher Report PDF / CSV vs. Print** | Teacher Class Report uses browser printing (`Print / Save PDF` → `window.print()`) with no server-side export; weekly trends, modal support notes, and report narrative recommendations show honest unavailable states when omitted by backend endpoints. | Click **`Print / Save PDF`** for browser print/PDF output; use **Researcher → Reports & Export** to demonstrate live backend CSV/JSON exports. |
| **Admin Deck shows `DEMONSTRATION DATA`** | Backend API on `:5001` stopped, token expired, or unauthenticated request. | Verify `:5001` health, re-login at `/login` as Admin, and click **Refresh Deck**. |
| **Browser screenshots location** | **35** genuine `1440×900` Chrome captures are stored in [docs/screenshots/](screenshots/) (all 5 roles including all 7 Researcher tabs and repaired Teacher tabs; `06-pattern-detective.png` and `07-tangram-quest.png` are omitted to preserve `student.demo` session history). | Present live in Chrome or reference PNG captures inside [docs/screenshots/](screenshots/) alongside `TESTING_REPORT.md`. |
