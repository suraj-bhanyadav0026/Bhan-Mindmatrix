# ANALYTICS DATA DICTIONARY & VARIABLE SPECIFICATION
## Project: BHAN MINDMATRIX
### Milestone 2 Specification — Phase 8

> **Document Version:** 2.0.0  
> **Date:** November 20, 2026  
> **Brand Identity:** BHAN MINDMATRIX (*"Explore. Think. Discover. Grow."*)  
> **Status:** Phase 8, Milestone 2 — Verified Data Dictionary & Schema Mappings  

---

## 1. Scope & Purpose

This document provides a comprehensive technical data dictionary for all raw telemetry fields, persistent database collections, and derived analytics entities utilized by the **BHAN MINDMATRIX Analytics Engine**.

---

## 2. Raw Telemetry Entities (Mongoose Collections)

### 2.1 Collection: `attempts` (`Attempt`)
*Primary immutable ledger recording every student attempt on any challenge.*

| Field Name | Type | Constraints / Enums | Nullable | Source | Analytical Definition & Use |
|:---|:---|:---|:---:|:---|:---|
| `_id` | ObjectId | Unique MongoDB primary key | No | MongoDB | Unique record identifier |
| `sessionId` | ObjectId | Ref: `GameSession` | No | Client / API | Correlates attempt to its game session |
| `studentId` | ObjectId | Ref: `StudentProfile` | No | Auth Token | Identifies the student learner |
| `questionId` | String | e.g. `'pd-q1-t1'` | No | Client | Identifies specific challenge prompt |
| `gameSlug` | String | e.g. `'pattern-detective'` | No | Session / Question | **Denormalized Optimization:** Eliminates join on Session |
| `subjectWorld` | String | `'math'\|'science'\|'code'\|'bio'\|'discovery'\|'creative'` | No | Question / Catalogue | **Denormalized Optimization:** Eliminates join on Question |
| `cognitiveSkill` | String | e.g. `'Pattern Recognition'` | No | Question / Catalogue | **Denormalized Optimization:** Eliminates join on Question |
| `attemptNumber` | Number | Integer $\ge 1$ | No | Engine | Used to compute $A_{\text{first}}$ and attempts/challenge $\bar{K}$ |
| `submittedValue` | Mixed | Any JSON serializable payload | No | Engine | Exact submitted response (tile, vector, coordinates) |
| `isCorrect` | Boolean | `true` \| `false` | No | Server Evaluation | Used to calculate accuracy and mastery |
| `initialResponseTimeMs` | Number | Milliseconds $\ge 0$ | No | Engine | Decision latency before first user interaction |
| `activeInteractionTimeMs`| Number | Milliseconds $\ge 0$ | No | Engine | Active solving time excluding idle & hint drawer |
| `idleDurationMs` | Number | Milliseconds $\ge 0$ | No | Engine | Inactivity periods $>10\text{ s}$; subtracted from active time |
| `hintViewingTimeMs` | Number | Milliseconds $\ge 0$ | No | Engine | Metacognitive reflection time inside hint drawer |
| `totalDurationMs` | Number | Milliseconds $\ge 0$ | No | Engine | Wall-clock elapsed duration for the attempt |
| `hintsUsedCount` | Number | Integer $0 \dots 3$ | No | Engine | Categorizes into independent ($=0$) vs assisted ($\ge 1$) |
| `difficultyTier` | Number | Integer $1 \dots 5$ | No | Engine / Adaptive | Stratifies comparisons by difficulty level |
| `adaptiveAction` | String | `'increase'\|'decrease'\|'maintain'\|'evaluating'` | No | Adaptive Service | Action triggered following this attempt |
| `timestamp` | Date | ISO 8601 UTC | No | Server Clock | Authoritative timestamp |

---

### 2.2 Collection: `sessions` (`GameSession`)
*Tracks gameplay sessions from launch through completion or abandonment.*

| Field Name | Type | Constraints / Enums | Nullable | Source | Analytical Definition & Use |
|:---|:---|:---|:---:|:---|:---|
| `_id` | ObjectId | Unique primary key | No | MongoDB | Unique session identifier |
| `studentId` | ObjectId | Ref: `StudentProfile` | No | Auth Token | Identifies session owner |
| `gameSlug` | String | e.g. `'pattern-detective'` | No | Client | Maps session to Subject World and cognitive domain |
| `sessionType` | String | `'voluntary'\|'assigned_mission'\|'retention_check'\|'transfer_test'` | No | Client / Mission | **Critical for Interest Discovery:** Isolates self-directed choices |
| `startingTier` | Number | Integer $1 \dots 5$ | No | Server | Initial calibrated difficulty tier |
| `currentTier` | Number | Integer $1 \dots 5$ | No | Adaptive Service | Current active difficulty tier |
| `endingTier` | Number | Integer $1 \dots 5$ | Yes | Server | Concluding difficulty tier at session wrap-up |
| `totalQuestions` | Number | Integer $\ge 0$ | No | Engine | Total challenges presented |
| `totalCorrect` | Number | Integer $\ge 0$ | No | Engine | Total challenges successfully mastered |
| `durationSeconds` | Number | Seconds $\ge 0$ | No | Engine | Total active session duration |
| `status` | String | `'in_progress'\|'completed'\|'abandoned'` | No | Server | Identifies task persistence and dropout patterns |
| `enjoymentRating` | Number | Integer $1 \dots 5$ | Yes | Voluntary Feedback | **Optional Child Sentiment:** Normalized via $(r - 1) / 4$ |
| `ratingCollectedAt`| Date | ISO 8601 UTC | Yes | Server Clock | Timestamp when rating was submitted |
| `startedAt` | Date | ISO 8601 UTC | No | Server Clock | Session launch timestamp |
| `completedAt` | Date | ISO 8601 UTC | Yes | Server Clock | Completion timestamp |

---

### 2.3 Collection: `behaviour_events` (`BehaviourEvent`)
*Append-only micro-interaction event stream emitted during active problem-solving.*

| Field Name | Type | Constraints / Enums | Nullable | Source | Analytical Definition & Use |
|:---|:---|:---|:---:|:---|:---|
| `_id` | ObjectId | Unique primary key | No | MongoDB | Unique event ID |
| `sessionId` | ObjectId | Ref: `GameSession` | No | Engine | Session context |
| `studentId` | ObjectId | Ref: `StudentProfile` | No | Auth Token | Learner context |
| `questionId` | String | Question slug or `'general'` | No | Engine | Active task context |
| `eventType` | String | Enums defined in `BehavioralEventType` | No | Engine | Identifies behavioral action |
| `clientTimestamp`| Number | Milliseconds (`Date.now()`) | No | Browser | High-resolution client event timestamp |
| `serverTimestamp`| Date | ISO 8601 UTC | No | Server Clock | Authoritative receipt timestamp |
| `metadata` | Mixed | JSON payload | Yes | Engine | Action-specific metadata |

---

### 2.4 Collection: `adaptive_decisions` (`AdaptiveDecision`)
*Auditable decision log documenting algorithmic difficulty adjustments.*

| Field Name | Type | Constraints / Enums | Nullable | Source | Analytical Definition & Use |
|:---|:---|:---|:---:|:---|:---|
| `_id` | ObjectId | Unique primary key | No | MongoDB | Unique decision log ID |
| `sessionId` | ObjectId | Ref: `GameSession` | No | Server | Correlates to active session |
| `studentId` | ObjectId | Ref: `StudentProfile` | No | Server | Student learner ID |
| `priorTier` | Number | Integer $1 \dots 5$ | No | Adaptive Engine | Difficulty tier before evaluation |
| `newTier` | Number | Integer $1 \dots 5$ | No | Adaptive Engine | Resulting difficulty tier |
| `actionTaken` | String | `'increase'\|'decrease'\|'maintain'` | No | Adaptive Engine | Directional shift |
| `performanceSnapshot` | Object | `{ rollingAccuracy, windowSize, consecutiveErrors }` | No | Adaptive Engine | Exact mathematical snapshot triggering rule |
| `ruleId` | String | e.g. `'ADAPT_RULE_01_ESCALATE'` | No | Adaptive Engine | Formal rule identifier |
| `decisionReason` | String | Text | No | Adaptive Engine | Pedagogical justification |
| `timestamp` | Date | ISO 8601 UTC | No | Server Clock | Log creation timestamp |

---

## 3. Derived Analytics Aggregations (Phase 8 Serving Layer)

### 3.1 Schema: `CognitiveProfileAggregate`
*Computed per student; updated upon session completion.*

```typescript
interface CognitiveProfileAggregate {
  studentId: string;
  updatedAt: Date;
  sampleSufficiency: {
    distinctQuestions: number;      // Mq (must be >= 5 for dimension reporting)
    totalAttempts: number;          // Na (all attempts submitted)
    completedSessions: number;      // Scomp
    observationWindowDays: number;  // Span of observations
    reportingCategory: 'Preliminary Observation' | 'Developing Pattern' | 'Consistent Observation';
  };
  // Formative dimensions based strictly on Accuracy and Independent Success
  radarDimensions: {
    patternRecognition: number | null; // [0.0, 100.0] or null if Mq < 5
    hypothesisTesting: number | null;
    algorithmicThinking: number | null;
    spatialReasoning: number | null;
    attentionalFocus: number | null;
    workingMemory: number | null;
    metacognitiveRegulation: number | null;
  };
  dimensionSampleCounts: Record<string, number>;
  // Response times are displayed strictly SEPARATELY, never as cognitive ability
  timingSummary: {
    totalObservations: number;
    validObservations: number;
    flaggedOutliersCount: number;
    excludedObservationsCount: number;
    exclusionReasons: Array<{ attemptId: string; reason: string }>;
    medianActiveTimeMs: number | null;
    medianTotalDurationMs: number | null;
    iqrMs: number | null;
  };
  disclaimerNotice: string;
}
```

### 3.2 Schema: `PerformanceSummary`
```typescript
interface PerformanceSummary {
  studentId: string;
  totalAttempts: number;
  distinctChallenges: number;
  firstAttemptAccuracy: number;        // Percentage [0, 100]
  finalMasteryAccuracy: number;        // Percentage [0, 100]
  independentSuccessRate: number;      // Percentage [0, 100]
  hintAssistedSuccessRate: number;     // Percentage [0, 100]
  averageAttemptsPerChallenge: number; // e.g. 1.45
  bySubject: Record<string, {
    distinctChallenges: number;
    firstAttemptAccuracy: number;
    finalMasteryAccuracy: number;
  }>;
}
```

### 3.3 Schema: `InterestVector`
```typescript
interface InterestVector {
  studentId: string;
  explorationBreadthPct: number;       // (Worlds explored / 6) * 100
  voluntarySessionCount: number;
  assignedSessionCount: number;
  voluntaryRatioPct: number | null;
  worldPreferences: Array<{
    worldSlug: string;
    worldName: string;
    interestIndex: number | null;      // [0.0, 1.0] or null if zero voluntary activity
    voluntaryPlayCount: number;
    replayCount: number;
    averageEnjoymentRating: number | null; // 1-5 scale or null if skipped
    normalizedEnjoyment: number | null;    // [0.0, 1.0] scale
    ratingSkipped: boolean;
  }>;
  exploratoryDisclaimer: string;
}
```

### 3.4 Schema: `ResearcherCohortExport`
```typescript
interface ResearcherCohortRecord {
  studySubjectId: string;              // HMAC-SHA256(studentId, STUDY_RESEARCH_PEPPER)
  gameSlug: string;
  subjectWorld: string;
  cognitiveSkill: string;
  difficultyTier: number;              // 1..5
  attemptNumber: number;
  isCorrect: boolean;
  activeInteractionTimeMs: number;
  hintsUsedCount: number;
  isFlaggedOutlier: boolean;
  fuzzedTimestamp: string;             // YYYY-MM-DDTHH:00:00Z (Hourly bin)
  dataSource: 'synthetic_demonstration';
}
```
