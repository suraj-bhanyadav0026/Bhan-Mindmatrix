# ANALYTICS ENGINE: ARCHITECTURE & SYSTEM SPECIFICATION
## Project: BHAN MINDMATRIX
### Milestone 2 Specification — Phase 8

> **Document Version:** 2.0.0  
> **Date:** November 20, 2026  
> **Brand Identity:** BHAN MINDMATRIX (*"Explore. Think. Discover. Grow."*)  
> **Status:** Phase 8, Milestone 2 — Verified Architecture & System Pipeline  

---

## 1. Executive Summary & Core Philosophy

The **BHAN MINDMATRIX Analytics Engine** is designed to transform raw micro-interaction and gameplay telemetry into auditable, reproducible, and formative learning indicators. 

In strict alignment with ethical developmental psychology and child data protection laws (Indian DPDP Act 2023, US COPPA, GDPR-K), the engine operates under five core non-negotiable principles:

1. **Decoupled Multivariate Dimensions:** Performance, engagement, interest, and improvement are computed and visualized as separate vectors. The engine strictly refuses to combine student behavior into a monolithic "intelligence score", IQ number, or single percentile ranking.
2. **Formative vs. Clinical Distinction:** All metrics represent formative problem-solving patterns on gamified challenges. They are never clinical, neuropsychological, or psychiatric diagnoses (e.g., no labeling of ADHD, autism, or dyslexia).
3. **Statistical Sample Sufficiency:** Every metric requires a minimum sample size ($N$). When $N < N_{\text{threshold}}$, metrics are explicitly flagged as `"Insufficient Evidence"` or `"Preliminary Observation"` rather than presenting misleading precision from 1–2 answers.
4. **Hysteresis & Non-Punitive Feedback:** Hints are recognized as constructive metacognitive strategies, not errors. Inactivity and idle times are filtered out so that reflection is never penalized as poor performance.
5. **Zero PII Exposure for Researchers:** Analytical aggregations for research enforce strict $k$-anonymity ($k \ge 5$), timestamp generalization (hourly buckets), and complete omission of direct identifiers.

---

## 2. Existing Data Audit

A comprehensive audit of the Mongoose models and actual event payloads implemented across Phases 4–7 was conducted:

| Collection / Model | Fields Available | Strengths | Gaps & Optimization Opportunities |
|:---|:---|:---|:---|
| **`attempts` (`Attempt`)** | `sessionId`, `studentId`, `questionId`, `attemptNumber`, `submittedValue`, `isCorrect`, `initialResponseTimeMs`, `activeInteractionTimeMs`, `idleDurationMs`, `hintViewingTimeMs`, `totalDurationMs`, `hintsUsedCount`, `difficultyTier`, `adaptiveAction`, `timestamp` | Append-only immutability; compound unique index on `(sessionId, questionId, attemptNumber)` prevents duplicates; disaggregated timing fields. | Does not denormalize `subjectWorld`, `gameSlug`, or `cognitiveSkill`. Aggregations currently require joining with `Question` or `GameSession`. **Recommendation:** Denormalize `subjectWorld` and `cognitiveSkill` into new attempt records. |
| **`sessions` (`GameSession`)** | `studentId`, `gameSlug`, `sessionType` (`voluntary`, `assigned_mission`, `retention_check`, `transfer_test`), `startingTier`, `currentTier`, `endingTier`, `totalQuestions`, `totalCorrect`, `durationSeconds`, `status`, `startedAt`, `completedAt` | Distinguishes voluntary from assigned sessions; tracks tier transitions across the session. | Lacks self-reported session enjoyment feedback (`enjoymentRating`). **Recommendation:** Add optional 1–5 enjoyment rating on session completion. |
| **`behaviour_events` (`BehaviourEvent`)** | `sessionId`, `studentId`, `questionId`, `eventType`, `clientTimestamp`, `serverTimestamp`, `metadata` | Fine-grained micro-interaction stream (`command_added`, `shape_rotated`, `map_route_selected`, `hint_viewed`, `option_hover`, `pause`, `resume`). | High volume. Must be queried using targeted time windows rather than loading unbounded event arrays. |
| **`adaptive_decisions` (`AdaptiveDecision`)** | `sessionId`, `studentId`, `priorTier`, `newTier`, `actionTaken`, `performanceSnapshot`, `ruleId`, `decisionReason`, `timestamp` | Transparent audit trail for all difficulty shifts with rule identifiers and human-readable explanations. | Ready for analytics. Decisions correlate with performance trajectories. |
| **`student_profiles` (`StudentProfile`)** | `userId`, `displayName`, `avatarId`, `ageGroup`, `gradeLevel`, `xpTotal`, `level`, `streakDays`, `lastActiveAt`, `guardianId`, `classId` | Authoritative demographics and gamification state. | Lacks stored historical radar snapshots. Aggregated radars should be computed dynamically or cached with expiration. |
| **`consent_records` (`ConsentRecord`)** | `studentId`, `guardianEmail`, `status`, `guardianRelationship`, `dpdp_digital`, `purpose`, `verificationMethod`, `verifiedAt`, `revokedAt` | Robust child privacy status tracking; immediate account suspension upon revocation. | Fully verified in Phase 5 checkpoint. |

---

## 3. Data Gaps & Architectural Adjustments

To ensure the Analytics Engine computes high-performance metrics without unindexed database lookups, the following non-breaking optimizations are planned for Milestone 2:

1. **Denormalization of Challenge Metadata on `Attempt`:**
   Add optional fields `gameSlug: string`, `subjectWorld: WorldSlug`, and `cognitiveSkill: string` to the `Attempt` schema. When an attempt is submitted, the backend copies these values from the challenge, enabling $O(1)$ grouping by world and cognitive dimension.
2. **Voluntary Session Enjoyment Rating on `GameSession`:**
   Add optional field `enjoymentRating?: number` (integer $1..5$) to `GameSession`, captured optionally on the session completion screen.
3. **Outlier Filtering Pipeline:**
   Implement Interquartile Range (IQR) filtering for response times so that unclosed tabs or accidental idle periods do not distort median latency metrics.

---

## 4. End-to-End Analytics Pipeline

```mermaid
flowchart TD
    subgraph DataSources["Data Sources (Raw Telemetry)"]
        A["Attempts (Append-Only)"]
        B["Game Sessions (Voluntary vs Assigned)"]
        C["Behaviour Events (Micro-Interactions)"]
        D["Adaptive Decisions (Rule Logs)"]
    end

    subgraph Pipeline["Analytics Processing Pipeline"]
        E["1. Telemetry Ingestion & Deduplication Filter"]
        F["2. Outlier Removal (IQR Valid Range Filter)"]
        G["3. Sample Sufficiency Gatekeeper (N >= Threshold)"]
        H["4. Decoupled Aggregation Workers"]
    end

    subgraph Workers["Decoupled Metric Engines"]
        H1["Performance Engine (Accuracy, Independence, Hints)"]
        H2["Engagement Engine (Voluntary Replays, Retention)"]
        H3["Interest Discovery Engine (Choice Probability)"]
        H4["Improvement Engine (Tier-Controlled Delta)"]
        H5["Cognitive Radar Engine (8-Dimension Formative)"]
    end

    subgraph RoleViews["Role-Based Serving Layer"]
        R1["Student View (Encouraging, Formative Radar, Badges)"]
        R2["Parent View (Habits, Exploration Variety, Screen-Time)"]
        R3["Teacher View (Class Progress, Cohort Mastery, Interventions)"]
        R4["Researcher View (k >= 5 Anonymized, Timestamps Generalized)"]
        R5["Admin View (System Vitals, Token Audits, Ingestion Health)"]
    end

    DataSources --> E
    E --> F
    F --> G
    G --> H
    H --> H1 & H2 & H3 & H4 & H5
    H1 & H2 & H3 & H4 & H5 --> RoleViews
```

---

## 5. Planned Phase 8 API Specifications

All analytics endpoints require authentication and enforce role-based access control (RBAC):

### 5.1 Student Learning Profile Analytics
* **Endpoint:** `GET /api/v1/analytics/student/me`
* **Access:** Student only (`req.user.role === 'student'`).
* **Payload:**
  - 8-Dimension Cognitive Radar values $[0.0, 1.0]$ with sample size indicators.
  - Multi-world exploration breadth ($\text{worlds\_explored} / 6$).
  - Independent vs. Hint-assisted success rates.
  - Recent activity trends.
  - Disclaimers: Non-diagnostic disclosure.

### 5.2 Scoped Parent Insights
* **Endpoint:** `GET /api/v1/analytics/parent/child/:childId`
* **Access:** Parent only; strictly enforced by `requireParentOfChild` middleware.
* **Payload:**
  - Exploration variety across Subject Worlds.
  - Screen time and active solving duration per week.
  - Learning streak history.
  - Demonstrated interest preferences (voluntary choices).

### 5.3 Scoped Teacher Class Analytics
* **Endpoint:** `GET /api/v1/analytics/teacher/class/:classId`
* **Access:** Teacher only; strictly enforced by `requireTeacherOfClass` middleware.
* **Payload:**
  - Aggregated class accuracy by subject and cognitive skill.
  - Distribution of difficulty tiers across students.
  - Identified areas where students proactively utilize hints.
  - Individual student summaries (scoped strictly to students enrolled in that class).

### 5.4 De-Identified Researcher Cohort Export
* **Endpoint:** `GET /api/v1/analytics/researcher/cohort`
* **Access:** Researcher only (`req.user.role === 'researcher'`).
* **Safeguards Enforced:**
  - Minimum cohort threshold: Query returns empty/403 if matching students $< 5$.
  - Timestamp fuzzing: Generalizes timestamps to hourly intervals.
  - Zero PII: Excludes names, emails, IPs, school names, parent contacts.
  - Supported formats: JSON and streaming CSV.

### 5.5 Administrator System Vitals
* **Endpoint:** `GET /api/v1/analytics/admin/overview`
* **Access:** Administrator only (`req.user.role === 'admin'`).
* **Payload:**
  - Total active students, parents, teachers, and classes.
  - 24-hour attempt ingestion velocity.
  - Security audit events and failed authorization spikes.

---

## 6. Testing & Validation Strategy

The Analytics Engine will be tested across four validation dimensions:

1. **Mathematical Accuracy (Unit Tests):** Verify accuracy, IQR outlier elimination, median calculations, and interest indexing against known statistical datasets.
2. **Sample Size Guards (Unit Tests):** Verify that queries with $N < N_{\text{threshold}}$ return status `"insufficient_data"` with appropriate confidence intervals.
3. **Data Isolation & Scoped Authorization (Integration Tests):** Confirm that parent A cannot view child B, teacher A cannot view class B, and students cannot query peer records.
4. **Researcher De-Identification (Integration Tests):** Confirm that small queries ($< 5$ subjects) are blocked, and exported datasets contain zero prohibited fields.
