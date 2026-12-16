# SYSTEM REQUIREMENTS SPECIFICATION (SRS)
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Status:** Phase 1 Architectural Contract  

---

## 1. Introduction & Vision

**BHAN MINDMATRIX** (powered by the **BHAN MINDMATRIX** cognitive architecture) is an intelligent, gamified cognitive learning, interest discovery, and adaptive assessment platform. It captures granular behavioral data during interactive gameplay to evaluate cognitive competencies, identify genuine academic interests, track longitudinal learning retention, and dynamically adapt challenge difficulty to the student's demonstrated needs.

### 1.1 Core Principles & Ethical Safeguards
1. **Four-Dimensional Separation:** The system shall strictly maintain independent tracking and reporting for:
   * **Dimension A — Interest:** Voluntary exploration, unprompted game selection, and subjective enjoyment.
   * **Dimension B — Performance:** Accuracy, attempt counts, and independent problem-solving success.
   * **Dimension C — Improvement:** Longitudinal trajectories across equivalent tasks over time.
   * **Dimension D — Engagement:** Session frequency, quest completion rates, and participation duration.
2. **Anti-Diagnostic Principle:** The platform shall explicitly refrain from making clinical diagnoses of cognitive disabilities, IQ scores, or deterministic career destinies. All reports describe observable behavioral performance with statistical limitations.
3. **Data Integrity & Immutability:** Individual attempts, timestamps, and behavioral telemetry are strictly append-only. No failed attempt shall ever be overwritten by a subsequent successful attempt.

---

## 2. User Roles & Permission Matrix

| Role | Description | Access Rights & Capabilities |
|---|---|---|
| **Student** | Primary learner exploring educational worlds. | Access Student Command Deck, play mini-games across 6 worlds, view personal XP/badges, complete missions, customize avatar. |
| **Parent / Guardian** | Overseer monitoring student growth. | Access Parent Dashboard, review weekly/monthly progress, view interest vs. performance comparisons, download PDF reports, manage child consent. |
| **Teacher / Educator** | Classroom instructor orchestrating learning. | Access Teacher Dashboard, manage classes and student rosters, view topic mastery heatmaps, diagnose common mistake patterns, assign targeted missions. |
| **Researcher** | Academic analyst evaluating behavioral data. | Access Researcher Hub, inspect raw anonymized telemetry, view response-time distributions, analyze adaptive transition matrices, export data. |
| **Administrator** | System custodian and content curator. | Access Admin Console, manage user roles, edit question bank, configure game parameters, oversee audit logs, monitor system health. |

---

## 3. Functional Requirements

### 3.1 Public Portal
- **FR-PUB-01:** The system shall provide an interactive landing page showcasing 3D/animated world previews, product vision, how it works, and ethical standards without fake marketing claims.
- **FR-PUB-02:** The system shall provide comprehensive public informational pages (`/about`, `/how-it-works`, `/worlds`, `/features`, `/research`, `/contact`, `/privacy`, `/terms`).

### 3.2 Authentication & Onboarding
- **FR-AUTH-01:** The system shall support secure registration and login using email/password (Argon2id/bcrypt) and JWT session tokens stored in secure, HttpOnly cookies.
- **FR-AUTH-02:** The system shall enforce Role-Based Access Control (RBAC) across all protected API routes and frontend pages.
- **FR-AUTH-03:** For underage student accounts (under 13/16), the system shall trigger a Parental Consent Workflow sending a secure digital consent request to a verified guardian email.

### 3.3 Student Experience & Gamification
- **FR-STU-01:** The student command deck shall display daily cognitive missions, XP progress, level tier, unlocked achievement badges, and recent game history.
- **FR-STU-02:** Students shall be able to explore 6 distinct Subject Worlds (Math, Science, Code, Bio, Discovery, Creative) containing 30 specialized mini-games.
- **FR-STU-03:** Completing challenges shall award XP, level milestones, and dynamic badges based on accuracy, perseverance, and problem-solving speed.

### 3.4 Shared Game Engine
- **FR-ENG-01:** All games shall implement a standardized lifecycle: `INIT -> QUESTION_LOAD -> PRESENT -> ACTIVE_SOLVING -> ATTEMPT_SUBMIT -> VALIDATE -> FEEDBACK -> ADAPTIVE_STEP -> COMPLETE`.
- **FR-ENG-02:** Every game shall provide a multi-tiered hint system (Level 1: conceptual prompt; Level 2: visual cue; Level 3: structural scaffold).
- **FR-ENG-03:** Games shall support optional timers with zero penalty for deliberate, deep-thinking tasks unless specifically testing fluency.

### 3.5 Behavioral Telemetry & Timing
- **FR-TEL-01:** The system shall measure Initial Response Time ($T_{\text{initial}}$), Active Solving Time ($T_{\text{active}}$), Inter-Attempt Time ($T_{\text{inter}}$), and Hint Viewing Duration ($T_{\text{hint}}$) with millisecond precision.
- **FR-TEL-02:** The system shall track window blur, focus, tab changes, and pause events to prevent idle time from distorting active cognitive solving metrics.
- **FR-TEL-03:** Every attempt shall be recorded as an immutable log containing submitted value, correctness, attempt number, and response time.

### 3.6 Analytics & Reporting
- **FR-ANA-01:** The system shall calculate First-Attempt Accuracy, Final Accuracy, Independent Success, and Hint Usage Rate.
- **FR-ANA-02:** Response-time distributions shall report both mean and median with Interquartile Range (IQR) filtering.
- **FR-ANA-03:** Longitudinal improvement shall be calculated strictly across equivalent tasks between sessions.
- **FR-ANA-04:** The system shall evaluate skill retention at 3-, 7-, and 14-day intervals and assess strategy transfer to novel contexts.

### 3.7 Adaptive Intelligence Engine
- **FR-ADP-01:** The system shall employ a rule-based difficulty adjustment engine operating across 5 difficulty tiers.
- **FR-ADP-02:** Escalation requires $\ge 4$ correct first-attempts out of the last 5 questions at the current tier.
- **FR-ADP-03:** Difficulty shall never change by more than $\pm 1$ tier per adjustment.
- **FR-ADP-04:** Every adaptive action shall log its timestamp, prior tier, new tier, performance inputs, rule ID, and plain-language justification.

---

## 4. Non-Functional Requirements

### 4.1 Performance & Scalability
- **NFR-PERF-01:** Game canvases shall maintain a fluid 60 FPS on standard desktop and mobile hardware.
- **NFR-PERF-02:** Telemetry ingestion API endpoints shall process and acknowledge batch events in $<100\text{ ms}$.
- **NFR-PERF-03:** Initial page load time for dashboard interfaces shall not exceed 1.5 seconds on 4G connections.

### 4.2 Security & Child Protection
- **NFR-SEC-01:** All data transmission shall occur over TLS 1.3 encryption.
- **NFR-SEC-02:** Student passwords shall be hashed using Argon2id or bcrypt (work factor $\ge 12$).
- **NFR-SEC-03:** PII shall be minimized; student profiles shall use pseudonymized screen names.
- **NFR-SEC-04:** Research export data must be completely de-identified and stripped of email, IP, and personal identifiers.

### 4.3 Accessibility & Responsiveness
- **NFR-ACC-01:** Interfaces shall conform to WCAG 2.1 Level AA standards with color contrast ratios $\ge 4.5:1$.
- **NFR-ACC-02:** The entire platform shall be responsive across Mobile (375px+), Tablet (768px+), and Desktop (1200px+).
- **NFR-ACC-03:** Reduced motion preferences (`prefers-reduced-motion`) shall be respected across all game and UI animations.
