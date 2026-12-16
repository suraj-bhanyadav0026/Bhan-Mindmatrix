# DATABASE SCHEMA & ENTITY SPECIFICATION
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Status:** Phase 1 Architectural Contract  

---

## 1. Entity-Relationship Overview

The BHAN MINDMATRIX database architecture encompasses 22 distinct entities designed to ensure referential integrity, support granular telemetry, and maintain an immutable audit trail of all student interactions.

```mermaid
erDiagram
    USERS ||--o{ STUDENT_PROFILES : owns
    USERS ||--o{ CONSENT_RECORDS : holds
    CLASSES ||--o{ STUDENT_PROFILES : enrolls
    STUDENT_PROFILES ||--o{ SESSIONS : executes
    SESSIONS ||--o{ ATTEMPTS : logs_immutable
    SESSIONS ||--o{ BEHAVIOUR_EVENTS : streams
    SESSIONS ||--o{ HINT_EVENTS : tracks
    SESSIONS ||--o{ ADAPTIVE_DECISIONS : triggers
    SUBJECTS ||--o{ GAMES : categorizes
    GAMES ||--o{ QUESTIONS : provides
    STUDENT_PROFILES ||--o{ SKILL_PERFORMANCE : aggregates
    STUDENT_PROFILES ||--o{ INTEREST_SCORES : computes
    STUDENT_PROFILES ||--o{ RETENTION_ASSESSMENTS : evaluates
```

---

## 2. Detailed Collection Schemas

### 2.1 Users (`users`)
```typescript
interface UserSchema {
  _id: ObjectId;
  email: string; // Unique, indexed
  passwordHash: string; // Argon2id or bcrypt hash
  role: 'student' | 'parent' | 'teacher' | 'researcher' | 'admin';
  status: 'active' | 'pending_consent' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.2 StudentProfiles (`student_profiles`)
```typescript
interface StudentProfileSchema {
  _id: ObjectId;
  userId: ObjectId; // Ref: User, unique
  displayName: string;
  avatarConfig: {
    baseId: string;
    accessories: string[];
    colorPalette: string;
  };
  ageGroup: '7-9' | '10-12' | '13-15' | '16+';
  gradeLevel: number;
  xpTotal: number;
  level: number;
  streakDays: number;
  lastActiveAt: Date;
  guardianId?: ObjectId; // Ref: User (Parent)
  classId?: ObjectId; // Ref: Class
  createdAt: Date;
}
```

### 2.3 ConsentRecords (`consent_records`)
```typescript
interface ConsentRecordSchema {
  _id: ObjectId;
  studentId: ObjectId; // Ref: StudentProfile
  guardianEmail: string;
  consentType: 'coppa_digital' | 'gdpr_k' | 'school_proxy';
  status: 'granted' | 'revoked' | 'pending';
  ipAddress: string;
  verificationToken: string;
  grantedAt?: Date;
  termsVersion: string;
}
```

### 2.4 Subjects & Games (`subjects`, `games`)
```typescript
interface SubjectSchema {
  _id: ObjectId;
  slug: 'math' | 'science' | 'code' | 'bio' | 'discovery' | 'creative';
  name: string;
  description: string;
  themeColor: string;
  iconUrl: string;
}

interface GameSchema {
  _id: ObjectId;
  subjectId: ObjectId; // Ref: Subject
  slug: string; // e.g., 'pattern-detective'
  title: string;
  mechanicType: 'sequence' | 'spatial' | 'circuit' | 'matching' | 'classification';
  cognitiveSkills: string[]; // e.g., ['pattern_recognition', 'inductive_reasoning']
  difficultyParameters: {
    minTier: 1;
    maxTier: 5;
    timeLimits: Record<number, number>;
  };
  isActive: boolean;
}
```

### 2.5 Questions (`questions`)
```typescript
interface QuestionSchema {
  _id: ObjectId;
  gameId: ObjectId; // Ref: Game
  subject: string;
  topic: string;
  subtopic: string;
  cognitiveSkill: string;
  difficultyTier: 1 | 2 | 3 | 4 | 5; // Indexed
  contentPayload: Record<string, any>; // Heterogeneous game-specific payload
  correctSolution: Record<string, any>;
  hints: Array<{
    level: 1 | 2 | 3;
    hintText: string;
    visualCueUrl?: string;
  }>;
  explanation: string;
  createdAt: Date;
}
```

### 2.6 Sessions (`sessions` / `GameSession`)
```typescript
interface SessionSchema {
  _id: ObjectId;
  studentId: ObjectId; // Ref: StudentProfile, indexed
  gameSlug: string;    // e.g. 'pattern-detective', indexed
  sessionType: 'voluntary' | 'assigned_mission' | 'retention_check' | 'transfer_test';
  startingTier: number; // 1..5
  currentTier: number;  // 1..5
  endingTier?: number;  // 1..5
  totalQuestions: number;
  totalCorrect: number;
  durationSeconds: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  enjoymentRating?: number; // Optional child rating: 1..5 normalized to [0..1]
  ratingCollectedAt?: Date;
  startedAt: Date;
  completedAt?: Date;
}
```

### 2.7 Attempts (IMMUTABLE) (`attempts`)
> **RULE:** This collection is strictly append-only. Overwriting records is prohibited.
```typescript
interface AttemptSchema {
  _id: ObjectId;
  sessionId: ObjectId; // Ref: GameSession, indexed
  studentId: ObjectId; // Ref: StudentProfile, indexed
  questionId: string;  // Challenge identifier, indexed
  gameSlug: string;    // Denormalized game slug for fast aggregations
  subjectWorld: 'math' | 'science' | 'code' | 'bio' | 'discovery' | 'creative'; // Denormalized
  cognitiveSkill: string; // Denormalized formative dimension
  attemptNumber: number; // 1, 2, 3...
  submittedValue: any;
  isCorrect: boolean;
  initialResponseTimeMs: number;
  activeInteractionTimeMs: number;
  idleDurationMs: number;
  hintViewingTimeMs: number;
  totalDurationMs: number;
  hintsUsedCount: number; // 0 = independent, >= 1 = assisted
  difficultyTier: number; // 1..5
  adaptiveAction: string;
  timestamp: Date; // Server immutable creation timestamp
}
```

### 2.8 BehaviourEvents & HintEvents (`behaviour_events`, `hint_events`)
```typescript
interface BehaviourEventSchema {
  _id: ObjectId;
  sessionId: ObjectId; // Ref: Session, indexed
  questionId: ObjectId; // Ref: Question
  eventType: 'first_interaction' | 'option_hover' | 'drag_start' | 'blur' | 'focus' | 'pause' | 'skip';
  clientTimestamp: number;
  serverTimestamp: Date;
  eventMetadata: Record<string, any>;
}

interface HintEventSchema {
  _id: ObjectId;
  sessionId: ObjectId; // Ref: Session
  questionId: ObjectId; // Ref: Question
  hintLevel: 1 | 2 | 3;
  viewDurationMs: number;
  wasSubsequentAttemptCorrect: boolean;
  timestamp: Date;
}
```

### 2.9 AdaptiveDecisions (`adaptive_decisions`)
```typescript
interface AdaptiveDecisionSchema {
  _id: ObjectId;
  sessionId: ObjectId; // Ref: Session, indexed
  studentId: ObjectId; // Ref: StudentProfile, indexed
  priorTier: number;
  newTier: number;
  actionTaken: 'increase' | 'decrease' | 'maintain' | 'scaffold_practice';
  performanceSnapshot: {
    rollingAccuracy: number;
    windowSize: number;
    consecutiveErrors: number;
  };
  ruleId: string; // e.g., 'ADAPT_RULE_01_ESCALATE'
  decisionReason: string;
  timestamp: Date;
}
```

### 2.10 SkillPerformance & InterestScores
```typescript
interface SkillPerformanceSchema {
  _id: ObjectId;
  studentId: ObjectId; // Ref: StudentProfile, indexed
  skillName: string; // e.g., 'spatial_reasoning'
  firstAttemptAccuracy: number;
  finalAccuracy: number;
  medianResponseTimeMs: number;
  totalPracticed: number;
  updatedAt: Date;
}

interface InterestScoreSchema {
  _id: ObjectId;
  studentId: ObjectId; // Ref: StudentProfile, indexed
  subjectSlug: string;
  voluntarySessionsCount: number;
  voluntaryTimeSpentSeconds: number;
  explicitEnjoymentScore: number; // 1–5 scale
  calculatedInterestIndex: number; // 0–100 scale
  confidenceMetric: number; // Based on sample size
  updatedAt: Date;
}
```

### 2.11 Security, Session & RBAC Collections

#### A. `refresh_tokens` (`RefreshToken`)
* **Purpose:** Stores cryptographically hashed refresh tokens with family tracking to support silent session renewal and detect token theft/replay attacks.
* **Schema Definition:**
  ```typescript
  interface RefreshTokenSchema {
    _id: ObjectId;
    tokenHash: string; // SHA-256 hash of refresh token; plaintext never persisted
    userId: ObjectId;  // Ref: User (indexed)
    familyId: string;  // UUID identifying the token generation family (indexed)
    isRevoked: boolean;// True once rotated or revoked
    expiresAt: Date;   // TTL index: auto-purged upon expiration
    createdAt: Date;
    updatedAt: Date;
  }
  ```
* **Indexes:** `{ tokenHash: 1 }`, `{ userId: 1 }`, `{ familyId: 1 }`, `{ expiresAt: 1 }` (TTL: `expireAfterSeconds: 0`).
* **Retention:** Maximum 7 days from issuance; purged automatically by MongoDB TTL background thread.
* **Security & Access Restrictions:** Internal system access only; never exposed via client API.

#### B. `password_reset_tokens` (`PasswordResetToken`)
* **Purpose:** Manages time-limited, single-use password recovery tokens.
* **Schema Definition:**
  ```typescript
  interface PasswordResetTokenSchema {
    _id: ObjectId;
    tokenHash: string; // SHA-256 hash of random 32-byte hex token (unique)
    userId: ObjectId;  // Ref: User (indexed)
    expiresAt: Date;   // TTL index: auto-purged after 15 minutes
    used: boolean;     // Set to true immediately upon successful password reset
    createdAt: Date;
  }
  ```
* **Indexes:** `{ tokenHash: 1 }` (Unique), `{ userId: 1 }`, `{ expiresAt: 1 }` (TTL: `expireAfterSeconds: 0`).
* **Retention:** Strictly 15 minutes; invalidated on first use.
* **Security & Access Restrictions:** Plaintext token dispatched via verified email only; token hash validated server-side.

#### C. `audit_logs` (`AuditLog`)
* **Purpose:** Immutable compliance and security ledger capturing authentication lifecycle, administrative actions, consent events, and authorization blocks.
* **Schema Definition:**
  ```typescript
  interface AuditLogSchema {
    _id: ObjectId;
    actorId?: ObjectId;     // Ref: User (null for unauthenticated attempts)
    actorRole?: UserRole;   // 'student' | 'parent' | 'teacher' | 'researcher' | 'admin'
    action: string;         // e.g. 'LOGIN_SUCCESS', 'UNAUTHORIZED_CHILD_ACCESS_ATTEMPT'
    targetResource: string; // Target endpoint or document identifier
    resourceId?: string;
    ipAddress: string;      // Client IP address
    userAgent?: string;
    status: 'success' | 'failure' | 'blocked';
    details?: Record<string, any>;
    timestamp: Date;        // Server-generated creation timestamp (indexed)
  }
  ```
* **Indexes:** `{ timestamp: -1 }`, `{ actorId: 1 }`, `{ action: 1 }`, `{ status: 1 }`.
* **Retention:** Immutable archival policy; retained for 1 to 3 years for educational audit compliance.
* **Security & Access Restrictions:** Read-only for authenticated Administrators via `/api/v1/admin/audit-logs`. No delete or update API exists.

#### D. `classes` (`Class`)
* **Purpose:** Manages educator-to-classroom mappings and student enrollments for school environments.
* **Schema Definition:**
  ```typescript
  interface ClassSchema {
    _id: ObjectId;
    teacherId: ObjectId;       // Ref: User (Teacher, indexed)
    className: string;         // e.g. 'Section 8-A Mathematics'
    gradeLevel: number;        // e.g. 8
    academicYear: string;      // e.g. '2026-2027'
    studentIds: ObjectId[];    // Ref: StudentProfile[]
    createdAt: Date;
    updatedAt: Date;
  }
  ```
* **Indexes:** `{ teacherId: 1 }`.
* **Retention:** Maintained for the duration of the academic year or until teacher/school archive.
* **Security & Access Restrictions:** Restricted to the assigned teacher (`teacherId === req.user.userId`) via `requireTeacherOfClass` middleware, or system administrators.

### 2.12 Gamification Collections (Phase 6 Additions)

#### A. `achievements` (`Achievement`)
* **Purpose:** Stores unlocked badges and milestone rewards earned by students through verified game completion.
* **Schema Definition:**
  ```typescript
  interface AchievementSchema {
    _id: ObjectId;
    studentId: ObjectId;      // Ref: User (Student, indexed)
    achievementId: string;    // Identifier from ACHIEVEMENT_DEFINITIONS roster
    unlockedAt: Date;         // Timestamp of milestone event
    xpAwarded: number;        // XP credited at unlock
    createdAt: Date;
    updatedAt: Date;
  }
  ```
* **Indexes:**
  * `{ studentId: 1, achievementId: 1 }` (Compound Unique — strictly prevents duplicate achievement unlocking).
  * `{ studentId: 1 }`.
* **Retention:** Permanent for the lifetime of the student account.
* **Security & Access Restrictions:** Readable by student (`userId === req.user.id`), parent of child, and teacher. Unlocking can only be initiated server-side upon verified attempt evaluation.

#### B. `missions` (`Mission`)
* **Purpose:** Tracks active, completed, and expired daily and weekly missions assigned to a student.
* **Schema Definition:**
  ```typescript
  interface MissionSchema {
    _id: ObjectId;
    studentId: ObjectId;          // Ref: User (Student, indexed)
    missionTemplateId: string;    // Template ID from DAILY/WEEKLY_MISSION_TEMPLATES
    frequency: 'daily' | 'weekly';
    status: 'active' | 'completed' | 'expired';
    progress: number;             // Current progression counter
    target: number;               // Completion threshold
    assignedAt: Date;
    completedAt?: Date;
    expiresAt: Date;              // Indexed expiration timestamp
    xpAwarded: number;
    createdAt: Date;
    updatedAt: Date;
  }
  ```
* **Indexes:**
  * `{ studentId: 1, status: 1 }`.
  * `{ expiresAt: 1 }` (Expiration index).
* **Retention:** Active missions transition to completed or expired. Expired missions archived after 30 days.
* **Security & Access Restrictions:** Restricted to student (`userId === req.user.id`). Progress incremented exclusively through verified server-side game session completion events.

### 2.13 Telemetry Stream Collection (Phase 7 Additions)

#### A. `behaviour_events` (`BehaviourEvent`)
* **Purpose:** Stores fine-grained, append-only micro-interaction telemetry streams emitted during interactive mini-game play.
* **Schema Definition:**
  ```typescript
  interface BehaviourEventSchema {
    _id: ObjectId;
    sessionId: ObjectId;        // Ref: GameSession (indexed)
    studentId: ObjectId;        // Ref: StudentProfile (indexed)
    questionId: string;         // Active challenge identifier
    eventType: string;          // e.g., 'command_added', 'shape_rotated', 'hint_viewed'
    clientTimestamp: number;    // High-resolution browser timestamp (performance.now())
    serverTimestamp: Date;      // Ingestion timestamp (default: Date.now, indexed)
    metadata?: Record<string, any>; // Interaction payload (e.g., rotation deg, coordinates)
  }
  ```
* **Indexes:**
  * `{ sessionId: 1, serverTimestamp: 1 }`.
* **Retention:** Immutable append-only audit stream. Retained for active research cohort modeling.
* **Security & Access Restrictions:** Ingestion via authenticated session (`req.user.profileId === session.studentId`). Stripped of all personal identifiers before exposure to researcher export endpoints.

---

## 3. Indexing Strategy

1. `attempts`: `{ studentId: 1, questionId: 1, attemptNumber: 1 }` (Compound Unique)
2. `attempts`: `{ sessionId: 1, timestamp: 1 }`
3. `behaviour_events`: `{ sessionId: 1, serverTimestamp: 1 }`
4. `questions`: `{ gameId: 1, difficultyTier: 1 }`
5. `adaptive_decisions`: `{ studentId: 1, timestamp: -1 }`
6. `sessions`: `{ studentId: 1, startedAt: -1 }`
7. `refresh_tokens`: `{ tokenHash: 1 }`, `{ userId: 1 }`, `{ expiresAt: 1 }` (TTL)
8. `password_reset_tokens`: `{ tokenHash: 1 }` (Unique), `{ expiresAt: 1 }` (TTL)
9. `audit_logs`: `{ timestamp: -1 }`, `{ action: 1 }`
10. `classes`: `{ teacherId: 1 }`
11. `achievements`: `{ studentId: 1, achievementId: 1 }` (Compound Unique)
12. `missions`: `{ studentId: 1, status: 1 }`, `{ expiresAt: 1 }`
13. `behaviour_events`: `{ sessionId: 1, serverTimestamp: 1 }`
