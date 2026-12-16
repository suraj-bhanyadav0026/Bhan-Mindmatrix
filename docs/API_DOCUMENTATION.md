# REST API CONTRACTS & SPECIFICATIONS
## Project: BHAN MINDMATRIX

> **Document Version:** 2.0.0  
> **Last Updated:** December 8, 2026  
> **Base Path:** `/api/v1` (Local Dev Default: `http://localhost:5001/api/v1`)

---

## 1. Authentication, Cookies & Security Headers

Protected routes accept authentication via:
1. `HttpOnly` cookie (`bhan_access_token`, `SameSite=Lax` by default or configurable via `COOKIE_SAME_SITE=none` over HTTPS), **and/or**
2. `Authorization: Bearer <JWT_ACCESS_TOKEN>` header.

Cross-origin browser requests from disallowed origins are rejected with HTTP **`403 Forbidden`** (`CORS_ORIGIN_FORBIDDEN`). Disallowed `Origin` headers receive no `Access-Control-Allow-Origin` header.

### Standard Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested resource was not found."
  },
  "timestamp": "2026-12-08T15:00:00.000Z"
}
```

---

## 2. Health & Infrastructure (`/api/v1`)

* **`GET /api/v1/health`** — Returns operational status, database connectivity (`connected` / `offline_mock_mode`), outbound email configuration status (`webhook` / `not_configured`), and active rate-limit store (`memory` / `mongodb`).

---

## 3. Authentication & Identity (`/api/v1/auth`)

* **`POST /api/v1/auth/register`** *(authRateLimiter)* — Register `student` or `parent` publicly; `teacher`, `researcher`, and `admin` require valid invitation/bootstrap secrets or Admin credentials. Creates `ConsentRecord` (`status: 'pending'`, 72h expiry) when an underage student (`7-9`, `10-12`, `13-15`) provides `guardianEmail`.
* **`POST /api/v1/auth/login`** *(authRateLimiter)* — Authenticate user and issue JWT pair + `HttpOnly` `bhan_access_token` cookie. Rejects suspended accounts with `403 ACCOUNT_SUSPENDED`.
* **`POST /api/v1/auth/refresh`** — Rotates single-use refresh tokens with token-family theft reuse detection (`403 SECURITY_ALERT`).
* **`POST /api/v1/auth/logout`** — Revokes submitted refresh token (if supplied) and clears `bhan_access_token` cookie.
* **`POST /api/v1/auth/forgot-password`** *(passwordResetRateLimiter)* — Issues 15-minute SHA-256 hashed reset token, sends via `EmailService` if configured (exposes `devResetToken` only in `development`).
* **`POST /api/v1/auth/reset-password`** *(passwordResetRateLimiter)* — Consumes single-use reset token, updates password (`bcryptjs` cost ≥ 12), and revokes all user sessions.
* **`POST /api/v1/auth/consent/request`** *(authRateLimiter)* — Issues/resends a fresh 72-hour `ConsentRecord` verification token for a `pending_consent` student (`devVerificationToken`/`devVerificationPath` exposed only in `development`).
* **`GET /api/v1/auth/consent/verify/:token`** — Verifies guardian consent token (checking expiration), marks `ConsentRecord` `granted`, activates student `User`, and writes `AuditLog`.
* **`POST /api/v1/auth/consent/withdraw`** *(JWT)* — Verified guardian or Admin revokes child consent, immediately suspending the student account and revoking all tokens.
* **`GET /api/v1/auth/me`** *(JWT)* — Returns authenticated `{ user, profile }`.
* **`PUT /api/v1/auth/onboarding`** *(JWT, student role)* — Validates and persists starter `avatarId`, `displayName`, `gradeLevel`, `ageGroup`, `preferredWorlds` (world interest slugs), and `onboardingCompleted: true`.

---

## 4. Student Experience (`/api/v1/student`)

All routes require `authenticateJwt` + `requireRole('student')`.

* **`GET /api/v1/student/profile`** — Authenticated `StudentProfile`.
* **`PUT /api/v1/student/profile/avatar`** — Updates `avatarId` after validating against `AVATAR_CATALOGUE` and required level unlocks (`403 AVATAR_LOCKED` if locked).
* **`GET /api/v1/student/dashboard`** — Aggregated Command Deck state: `profile`, `avatar`, `levelInfo`, `nextLevelInfo`, `xpProgress`, `stats`, `worlds`, `activeMissions`, `recentAchievements`, `recentActivity`, `xpAccounting`, and `nonDiagnosticDisclaimer`.
* **`GET /api/v1/student/progress`** — Longitudinal & cognitive analytics summary enforcing $M_q \ge 5$ distinct-challenge gating per cognitive dimension (`score: null` when insufficient), processing speed excluded from ability scores, achievements catalog, `xpAccounting`, and non-diagnostic disclosure.
* **`GET /api/v1/student/missions`** — Synchronizes and returns active `daily` and `weekly` missions plus `xpAccounting` metadata.
* **`GET /api/v1/student/achievements`** — Returns unlocked achievements with `xpAwarded`, `xpCreditedToBalance: false`, and `xpAccounting`.
* **`GET /api/v1/student/worlds`** — Per-world summary across the 6 Subject Worlds.
* **`GET /api/v1/student/worlds/:worldSlug`** — Detailed world summary and playable status for all modules in that world.

> **XP Accounting Contract:** `StudentProfile.xpTotal` and `level` are credited **exclusively** by verified gameplay attempts (`+50` first-attempt correct, `+25` retry correct) and session completions (`+25` once). Mission and Achievement `xpReward`/`xpAwarded` fields record **milestone badge metadata only** (`xpCreditedToBalance: false`) and do not separately add to `xpTotal`.

---

## 5. Interactive Mini-Games, Grading & Telemetry (`/api/v1/games`)

All routes require `authenticateJwt` (`game routes enforce active status on student session/attempt endpoints`).

* **`GET /api/v1/games/catalogue`** — Lists all 6 Subject Worlds and 30 `GAME_CATALOGUE` entries.
* **`GET /api/v1/games/:gameSlug/questions`** *(optional `?tier=1..5`)* — Returns sanitized questions (`solution`, `explanation`, and `content.parts[].targetRegion` stripped before response).
* **`POST /api/v1/games/session/start`** — Creates a `GameSession` resolving `startingTier` server-side from prior completed sessions (default `1`).
* **`POST /api/v1/games/session/:sessionId/attempt`** — Grades answer **server-side** (`GameController.evaluateSubmission`), enforces per-attempt uniqueness/concurrency idempotency via compound DB index (`studentId`, `sessionId`, `questionId`, `attemptNumber`), records disaggregated timing (`initialResponseTimeMs`, `activeInteractionTimeMs`, `idleDurationMs`, `hintViewingTimeMs`), updates `xpTotal`/`level` atomically, evaluates ADAPT-01–ADAPT-04 adaptive tier transitions, and writes `AdaptiveDecision`.
  * **Request:**
    ```json
    {
      "questionId": "pd-q1-t1",
      "attemptNumber": 1,
      "submittedValue": 10,
      "initialResponseTimeMs": 1420,
      "activeInteractionTimeMs": 3200,
      "idleDurationMs": 0,
      "hintViewingTimeMs": 0,
      "totalDurationMs": 4620,
      "hintsUsedCount": 0,
      "difficultyTier": 1
    }
    ```
* **`POST /api/v1/games/session/:sessionId/events`** — Batch-ingests validated behavioral micro-interaction events (`BehaviourEvent`).
* **`POST /api/v1/games/session/:sessionId/complete`** — Atomically marks session `completed` (`$ne: 'completed'` guard), awards single `+25 XP` bonus once, and triggers streak/mission/achievement synchronization.

---

## 6. Parent, Teacher, Researcher & Admin Portals

* **Parent (`/api/v1/parent/*`)** *(JWT + `requireRole('parent')` + `requireParentOfChild`)*:
  `GET /children`, `GET /child/:studentId/overview`, `GET /child/:studentId/analytics`, `GET /child/:studentId/activity`, `GET /child/:studentId/controls`, `POST /child/:studentId/controls`.
* **Teacher (`/api/v1/teacher/*`)** *(JWT + `requireRole('teacher')` + `requireTeacherOfClass` / `requireStudentInClass`)*:
  `GET /classes`, `GET /class/:classId/overview`, `GET /class/:classId/analytics`, `GET /class/:classId/skills`, `GET /class/:classId/students`, `GET /class/:classId/student/:studentId/progress`, `GET /class/:classId/alerts`, `GET /class/:classId/exploration`, `GET /class/:classId/report`.
* **Researcher (`/api/v1/researcher/*`)** *(JWT + `requireRole('researcher')` + `requireResearcherOfStudy`)*:
  `GET /studies`, `GET /study/:studyId/overview`, `GET /study/:studyId/cohort/analytics`, `GET /study/:studyId/cohort/skills`, `GET /study/:studyId/cohort/exploration`, `GET /study/:studyId/cohort/longitudinal`, `GET /study/:studyId/reports`, `POST /study/:studyId/reports/export` (enforcing $k \ge 5$, zero PII, study-scoped pseudonyms, hourly timestamp fuzzing), `GET /study/:studyId/audit`.
* **Admin (`/api/v1/admin/*`)** *(JWT + `requireRole('admin')`)*:
  `GET /overview`, `GET /telemetry/stats`, `GET /compliance/overview`, `GET /users`, `PUT /users/:userId/status` (prevents self-suspension & reactivating students without verified `granted` consent), `GET /audit-logs` (`{ success: true, data: AuditLogEntry[], pagination }` when `page` query param is supplied).
