/**
 * BHAN MINDMATRIX — Core TypeScript Definitions & Domain Models
 */

// User Roles
export type UserRole = 'student' | 'parent' | 'teacher' | 'researcher' | 'admin';

export interface IUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: 'active' | 'pending_consent' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

// Student Profile & Demographics
export interface IStudentProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarId: string;
  ageGroup: '7-9' | '10-12' | '13-15' | '16+';
  gradeLevel: number;
  xpTotal: number;
  level: number;
  streakDays: number;
  lastActiveAt: Date;
  guardianId?: string;
  classId?: string;
  preferredWorlds?: WorldSlug[];
  onboardingCompleted?: boolean;
  createdAt: Date;
}

// Six Subject Worlds
export type WorldSlug = 'math' | 'science' | 'code' | 'bio' | 'discovery' | 'creative';

export interface ISubjectWorld {
  slug: WorldSlug;
  name: string;
  description: string;
  themeColor: string;
  iconPath: string;
  totalGames: number;
}

// Difficulty Tiers (1 to 5)
export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

// Standardized Question Interface
export interface IQuestion<TContent = Record<string, any>, TSolution = any> {
  id: string;
  gameSlug: string;
  subject: WorldSlug;
  topic: string;
  subtopic: string;
  cognitiveSkill: string;
  difficultyTier: DifficultyTier;
  content: TContent;
  solution: TSolution;
  hints: Array<{
    level: 1 | 2 | 3;
    hintText: string;
    visualCueUrl?: string;
  }>;
  explanation: string;
  createdAt: Date;
}

// Session Model
export type SessionType = 'voluntary' | 'assigned_mission' | 'retention_check' | 'transfer_test';

export interface IGameSession {
  id: string;
  studentId: string;
  gameSlug: string;
  sessionType: SessionType;
  startingTier: DifficultyTier;
  currentTier: DifficultyTier;
  endingTier?: DifficultyTier;
  totalQuestions: number;
  totalCorrect: number;
  durationSeconds: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  enjoymentRating?: number; // Optional child sentiment (1-5 normalized via (r-1)/4)
  ratingCollectedAt?: Date;
  startedAt: Date;
  completedAt?: Date;
}

// Immutable Attempt Telemetry Record
export interface IAttemptRecord {
  id: string;
  sessionId: string;
  studentId: string;
  questionId: string;
  gameSlug?: string;
  subjectWorld?: WorldSlug;
  cognitiveSkill?: string;
  attemptNumber: number;
  submittedValue: any;
  isCorrect: boolean;
  timing: {
    presentationTimestamp: number;
    submissionTimestamp: number;
    initialResponseTimeMs: number;
    activeInteractionTimeMs: number;
    idleDurationMs: number;
    hintViewingTimeMs: number;
  };
  hintsUsedCount: number;
  context: {
    difficultyTier: DifficultyTier;
    adaptiveAction: string;
    screenResolution?: string;
  };
  timestamp: Date;
}

// Behavioral Micro-Interaction Event
export type BehavioralEventType =
  | 'game_started'
  | 'question_presented'
  | 'first_interaction'
  | 'answer_submitted'
  | 'answer_changed'
  | 'incorrect_attempt'
  | 'correct_attempt'
  | 'hint_requested'
  | 'hint_viewed'
  | 'hint_closed'
  | 'command_added'
  | 'command_removed'
  | 'robot_movement_executed'
  | 'shape_moved'
  | 'shape_rotated'
  | 'map_route_selected'
  | 'challenge_completed'
  | 'game_paused'
  | 'game_resumed'
  | 'game_abandoned'
  | 'option_hover'
  | 'tile_drag_start'
  | 'tile_drop'
  | 'window_blur'
  | 'window_focus';

export interface IBehaviourEvent {
  id: string;
  sessionId: string;
  questionId: string;
  eventType: BehavioralEventType;
  clientTimestamp: number;
  serverTimestamp: Date;
  metadata?: Record<string, any>;
}

// Adaptive Engine Decision Log
export interface IAdaptiveDecision {
  id: string;
  sessionId: string;
  studentId: string;
  priorTier: DifficultyTier;
  newTier: DifficultyTier;
  actionTaken: 'increase' | 'decrease' | 'maintain' | 'scaffold_practice';
  performanceSnapshot: {
    rollingAccuracy: number;
    windowSize: number;
    consecutiveErrors: number;
  };
  ruleId: string;
  decisionReason: string;
  timestamp: Date;
}

// Cognitive Skill Radar Dimensions (8 Dimensions)
export interface ICognitiveProfileRadar {
  patternRecognition: number;
  numericalReasoning: number;
  logicalDeduction: number;
  spatialRotation: number;
  algorithmicLogic: number;
  classification: number;
  processingSpeed: number;
  cognitiveFlexibility: number;
}

// ═══ Phase 6: Student Experience Types ═══

// Avatar System
export interface IAvatar {
  id: string;
  name: string;
  emoji: string;
  category: 'astronaut' | 'animal' | 'robot' | 'nature';
  unlockCondition: 'free' | 'level' | 'achievement' | 'world_complete';
  requiredLevel?: number;
  requiredAchievementId?: string;
}

// Achievement System
export interface IAchievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: 'exploration' | 'mastery' | 'streak' | 'social' | 'creative';
  xpReward: number;
  condition: {
    type: 'games_completed' | 'worlds_explored' | 'streak_days' | 'xp_earned' | 'perfect_score' | 'first_game';
    threshold: number;
    worldSlug?: WorldSlug;
  };
}

export interface IStudentAchievement {
  id: string;
  studentId: string;
  achievementId: string;
  unlockedAt: Date;
  xpAwarded: number;
}

// Mission System
export type MissionFrequency = 'daily' | 'weekly';
export type MissionStatus = 'active' | 'completed' | 'expired';

export interface IMission {
  id: string;
  title: string;
  description: string;
  emoji: string;
  frequency: MissionFrequency;
  xpReward: number;
  condition: {
    type: 'complete_game' | 'explore_world' | 'complete_different_games' | 'practice_skill' | 'return_to_world';
    threshold: number;
    worldSlug?: WorldSlug;
    gameSlug?: string;
  };
}

export interface IStudentMission {
  id: string;
  studentId: string;
  missionId: string;
  status: MissionStatus;
  progress: number;
  target: number;
  assignedAt: Date;
  completedAt?: Date;
  expiresAt: Date;
  xpAwarded: number;
}

// XP & Level System
export interface ILevelDefinition {
  level: number;
  xpRequired: number;
  title: string;
  badge: string;
}

// World Progress
export interface IWorldProgress {
  worldSlug: WorldSlug;
  gamesCompleted: number;
  totalGames: number;
  bestScore: number;
  totalAttempts: number;
  lastPlayedAt?: Date;
}

// Student Activity Feed
export interface IActivityFeedItem {
  id: string;
  type: 'game_completed' | 'achievement_unlocked' | 'level_up' | 'streak_extended' | 'world_explored' | 'mission_completed';
  title: string;
  description: string;
  emoji: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}


// ═══ Phase 7: Game Engine & Interaction Contracts ═══

export interface IGameEngineTelemetry {
  initialResponseTimeMs: number;
  activeInteractionTimeMs: number;
  idleDurationMs: number;
  hintViewingTimeMs: number;
  totalDurationMs: number;
  attemptsCount: number;
  hintsUsedCount: number;
}

export interface IGameSubmissionPayload<T = any> {
  questionId: string;
  attemptNumber: number;
  submittedValue: T;
  telemetry: IGameEngineTelemetry;
  difficultyTier: DifficultyTier;
}

export interface IAdaptiveSubmissionSummary {
  priorTier: DifficultyTier;
  newTier: DifficultyTier;
  actionTaken: 'increase' | 'decrease' | 'maintain' | 'scaffold_practice';
  ruleId?: string;
  reason?: string;
  fluencyPracticeRecommended?: boolean;
  scaffoldRecommended?: boolean;
}

export interface IGameEngineCallbacks<T = any> {
  onFirstInteraction: () => void;
  onSubmitAnswer: (submission: IGameSubmissionPayload<T>) => Promise<{
    isCorrect: boolean;
    explanation: string;
    xpEarned: number;
    newTier?: DifficultyTier;
    adaptiveEvaluation?: IAdaptiveSubmissionSummary;
  } | void>;
  onHintRequested: (hintLevel: 1 | 2 | 3) => void;
  onHintClosed: () => void;
  onRecordEvent: (eventType: BehavioralEventType, metadata?: Record<string, any>) => void;
}

export interface IGameProps<TContent = any, TSolution = any> {
  question: Omit<IQuestion<TContent, TSolution>, 'solution' | 'explanation'> & {
    solution?: TSolution;
    explanation?: string;
  };
  callbacks: IGameEngineCallbacks;
  isEvaluating: boolean;
  disabled?: boolean;
}
