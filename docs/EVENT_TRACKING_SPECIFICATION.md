# BEHAVIORAL EVENT TRACKING SPECIFICATION
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Status:** Phase 1 Architectural Contract  

---

## 1. Timing Architecture & Event Lifecycle

Behavioral telemetry is fundamental to BHAN MINDMATRIX. The platform rejects the simplistic assumption that total elapsed wall-clock time represents cognitive solving effort.

```mermaid
sequenceDiagram
    autonumber
    participant Client as Web Client / Canvas
    participant Tracker as Client Telemetry Tracker
    participant Server as Telemetry Ingestion API
    participant Store as Immutable Event Store

    Client->>Tracker: Question Rendered (T0)
    Note over Tracker: Timer T0 Started (Presentation)
    Client->>Tracker: First Touch / Click / Keystroke (T1)
    Note over Tracker: Initial Hesitation = T1 - T0
    Client->>Tracker: Hint Icon Clicked (T2)
    Note over Tracker: Hint Window Active
    Client->>Tracker: First Answer Submitted (T3)
    Note over Tracker: Initial Response Time = T3 - T0
    Tracker->>Server: Flush Event Batch (T3 Payload)
    Server->>Store: Append Immutable Attempt Record
    Server-->>Client: Validation Result & Adaptive Action
```

---

## 2. Timing Definitions

1. **Initial Response Time ($T_{\text{initial}}$):**
   $$T_{\text{initial}} = T_{\text{first\_submit}} - T_{\text{presentation}}$$
   Measures time taken from question appearance until the first attempt is submitted.
2. **Active Interaction Time ($T_{\text{active}}$):**
   Cumulative duration where the user is actively engaging with the canvas (cursor in motion, key down, drag active). Pauses if idle for $>3000\text{ ms}$.
3. **Inter-Attempt Time ($T_{\text{inter}}$):**
   $$T_{\text{inter}} = T_{\text{attempt}_{k}} - T_{\text{attempt}_{k-1}}$$
   Measures reflection and strategy modification time following an incorrect attempt.
4. **Hint Viewing Time ($T_{\text{hint}}$):**
   Active time spent with a hint modal open before returning to the puzzle.
5. **Idle / Hesitation Duration ($T_{\text{idle}}$):**
   $$T_{\text{idle}} = T_{\text{total\_duration}} - T_{\text{active}}$$
   Includes browser tab blur, window defocus, and pause periods.

---

## 3. Strict Event Schema

### 3.1 `Attempt` Record (Immutable)
```json
{
  "_id": "att_673e4b901a",
  "sessionId": "ses_99214a",
  "studentId": "stu_bhan_01",
  "gameId": "pattern-detective",
  "questionId": "q_math_seq_08",
  "attemptNumber": 1,
  "submittedValue": { "selectedTile": 36 },
  "isCorrect": true,
  "timing": {
    "presentationTimestamp": 1732115400000,
    "firstInteractionTimestamp": 1732115402400,
    "submissionTimestamp": 1732115408900,
    "initialResponseTimeMs": 8900,
    "activeInteractionTimeMs": 6500,
    "idleDurationMs": 2400,
    "hintViewingTimeMs": 0
  },
  "hintsUsed": 0,
  "context": {
    "difficultyTier": 3,
    "screenSize": "1440x900",
    "deviceType": "desktop"
  },
  "createdAt": "2026-11-20T20:30:08.900Z"
}
```

### 3.2 Micro-Interaction Event (`BehaviourEvent`)
```json
{
  "_id": "evt_8832c0f",
  "sessionId": "ses_99214a",
  "questionId": "q_math_seq_08",
  "eventType": "window_blur",
  "clientTimestamp": 1732115404100,
  "serverTimestamp": "2026-11-20T20:30:04.150Z",
  "metadata": {
    "reason": "tab_switched",
    "timeSincePresentationMs": 4100
  }
}
```

---

## 4. Invalidation & Data Cleaning Rules

1. **Window Blur Deductions:** Any duration where the document is hidden (`document.visibilityState === 'hidden'`) is subtracted from active solving time.
2. **Extreme Outlier Filtering:** Response times $<400\text{ ms}$ are flagged as `accidental_touch` or `impulsive_guess`; response times $>300,000\text{ ms}$ (5 minutes) without interaction are flagged as `session_abandoned`.
3. **Anti-Duplication:** Each attempt event carries a client-generated UUID idempotency key to prevent double logging caused by intermittent network retries.
