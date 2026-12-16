# SYSTEM ARCHITECTURE & TOPOLOGY
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Status:** Phase 1 Architectural Contract  

---

## 1. High-Level Architectural Overview

BHAN MINDMATRIX implements a multi-tier, decoupled, event-driven architecture designed to support high-frequency behavioral telemetry, real-time adaptive game execution, and complex longitudinal analytics.

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Web & Mobile Browser)"]
        UI["React / Next.js Responsive UI"]
        GameRuntime["Canvas 2D / PixiJS Game Framework"]
        TelemetryBuffer["Client-Side Event Buffer & Telemetry Tracker"]
    end

    subgraph GatewayLayer ["API Gateway & Security Layer"]
        Gateway["Express / Next.js Gateway"]
        AuthMiddleware["JWT & RBAC Security Middleware"]
        RateLimiter["Adaptive Rate Limiting & DoS Shield"]
    end

    subgraph ServiceLayer ["Core Application Services"]
        GameSvc["Game Session & Question Orchestrator"]
        AdaptiveEngine["Rule-Based Adaptive Intelligence Engine"]
        TelemetryIngest["Telemetry Validation & Ingestion Pipeline"]
        AnalyticsSvc["Statistical & Longitudinal Metrics Engine"]
        InterestSvc["Interest Discovery (RIASEC & Engagement) Engine"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        MongoDB[("Primary MongoDB: Users, Profiles, Questions, Sessions")]
        AttemptStore[("Immutable Attempt & Telemetry Event Store")]
        CacheStore[("Redis / In-Memory Session Cache")]
    end

    subgraph ResearchWorker ["Research & Advanced Analytics Worker"]
        PythonBridge["Python 3.14 Analytics (Pandas / NumPy)"]
        ISAADComparator["ISAAD Benchmark & Export Pipeline"]
    end

    UI --> Gateway
    GameRuntime --> GameSvc
    TelemetryBuffer --> TelemetryIngest
    Gateway --> AuthMiddleware --> RateLimiter
    RateLimiter --> GameSvc
    RateLimiter --> AnalyticsSvc
    RateLimiter --> InterestSvc
    GameSvc --> AdaptiveEngine
    GameSvc --> CacheStore
    GameSvc --> MongoDB
    TelemetryIngest --> AttemptStore
    AnalyticsSvc --> AttemptStore
    AnalyticsSvc --> PythonBridge
    PythonBridge --> ISAADComparator
```

---

## 2. Architectural Subsystems

### 2.1 Client Subsystem (`apps/web`)
* **Framework:** Next.js (App Router) + React 19 + TypeScript.
* **Styling & Design System:** Tailwind CSS with custom CSS variables (Design Tokens) and Framer Motion for cinematic UI transitions.
* **Game Runtime:** HTML5 Canvas / PixiJS engine providing hardware-accelerated 2D rendering at 60 FPS, completely decoupled from React DOM reconciliation.
* **Client Telemetry Buffer:** An in-memory queue backed by browser `IndexedDB` that aggregates micro-interactions (mouse hovers, keystrokes, pauses) and flushes them in compressed batches every 3 seconds or on critical state transitions.

### 2.2 API Gateway & Services Subsystem (`apps/server`)
* **Runtime:** Node.js v22.20.0 with Express and TypeScript.
* **Session Management:** Stateless JWT authentication delivered via `SameSite=Strict`, `HttpOnly` cookies, complemented by Redis session caching for live multiplayer or active game state.
* **Validation Layer:** Strict schema validation using Zod or Joi on every incoming API payload before dispatch to services.
* **Adaptive Service:** Decoupled business logic executing deterministic state machine transitions based on rolling accuracy windows and error taxonomy.

### 2.3 Data & Persistence Subsystem
* **Database Engine:** MongoDB with Mongoose ODM.
* **Separation of Concerns:**
  * **Operational Collections:** Users, Profiles, Questions, Games, Classes, Achievements.
  * **Immutable Event Collections:** Attempts, BehaviourEvents, HintEvents, AdaptiveDecisions (append-only with compound time-series indexes).
* **Indexing Strategy:** Compound indexes on `(studentId, sessionId, timestamp)` and `(gameId, difficultyTier)` to achieve sub-10ms lookup times.

### 2.4 Research & Advanced Analytics Subsystem (`apps/analytics-service`)
* **Runtime:** Python 3.14 with Pandas, NumPy, and Scipy.
* **Role:** Executes batch calculations, longitudinal curve fitting, IQR outlier filtering, and comparative benchmarking against the historical `cleaned_ISAAD_dataset.csv`.
* **Export Engine:** Produces anonymized scientific datasets in CSV and JSON-Lines formats for researcher access.

---

## 3. Technology Stack Justification

| Technology | Selection | Primary Justification |
|---|---|---|
| **Frontend Framework** | React / Next.js (TypeScript) | Strong typing, enterprise-grade component ecosystem, fast SSR/SSG for public pages, client-side SPA speed for games. |
| **Styling** | Tailwind CSS + Framer Motion | High developer velocity, predictable design token enforcement, zero CSS runtime bloat, fluid educational micro-interactions. |
| **Game Rendering** | Canvas 2D / PixiJS | Consistent 60 FPS across varied hardware, immune to React virtual DOM re-render lag, fine-grained control over frame timing. |
| **Backend API** | Node.js + Express (TypeScript) | Non-blocking asynchronous I/O ideal for handling concurrent telemetry streams; unified TypeScript contracts across client and server. |
| **Database** | MongoDB + Mongoose | Dynamic schema flexibility accommodating 30 distinct game types, nested question structures, and high-frequency event documents. |
| **Analytics Engine** | Python 3.14 (Pandas/NumPy) | Industry standard for mathematical verification, IQR outlier detection, and historical dataset (`ISAAD`) alignment. |
| **Testing** | Vitest, React Testing Library, Playwright | Fast unit tests for mathematical formulas, component reliability, and automated end-to-end user journey verification. |
