import mongoose, { Schema, Document } from 'mongoose';
import { DifficultyTier } from '@bhan-mindmatrix/shared';

/**
 * IMMUTABLE ATTEMPT RECORD
 * In strict compliance with research methodology, attempt records are append-only.
 * Failed attempts are never overwritten by subsequent attempts.
 */
export interface IAttemptDocument extends Document {
  sessionId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  questionId: string;
  gameSlug?: string;
  subjectWorld?: string;
  cognitiveSkill?: string;
  attemptNumber: number;
  submittedValue: any;
  isCorrect: boolean;
  initialResponseTimeMs: number;
  activeInteractionTimeMs: number;
  idleDurationMs: number;
  hintViewingTimeMs: number;
  totalDurationMs: number;
  hintsUsedCount: number;
  difficultyTier: DifficultyTier;
  adaptiveAction: string;
  timestamp: Date;
}

const AttemptSchema = new Schema<IAttemptDocument>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'GameSession',
      required: true,
      index: true
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true
    },
    questionId: {
      type: String,
      required: true,
      index: true
    },
    gameSlug: {
      type: String,
      index: true
    },
    subjectWorld: {
      type: String,
      enum: ['math', 'science', 'code', 'bio', 'discovery', 'creative'],
      index: true
    },
    cognitiveSkill: {
      type: String,
      index: true
    },
    attemptNumber: {
      type: Number,
      required: true
    },
    submittedValue: {
      type: Schema.Types.Mixed,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true,
      index: true
    },
    initialResponseTimeMs: {
      type: Number,
      required: true
    },
    activeInteractionTimeMs: {
      type: Number,
      required: true
    },
    idleDurationMs: {
      type: Number,
      default: 0
    },
    hintViewingTimeMs: {
      type: Number,
      default: 0
    },
    totalDurationMs: {
      type: Number,
      required: true
    },
    hintsUsedCount: {
      type: Number,
      default: 0
    },
    difficultyTier: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    adaptiveAction: {
      type: String,
      default: 'maintain'
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: false // No auto-updatedAt; strictly immutable creation timestamp
  }
);

// Compound Unique Index: prevents duplicate attempt logging for the same question within a session
AttemptSchema.index({ sessionId: 1, questionId: 1, attemptNumber: 1 }, { unique: true });
AttemptSchema.index(
  { sessionId: 1, questionId: 1 },
  { unique: true, partialFilterExpression: { isCorrect: true } }
);
AttemptSchema.index({ studentId: 1, timestamp: -1 });
AttemptSchema.index({ studentId: 1, subjectWorld: 1 });
AttemptSchema.index({ studentId: 1, cognitiveSkill: 1 });
AttemptSchema.index({ studentId: 1, gameSlug: 1 });

export const Attempt = mongoose.model<IAttemptDocument>('Attempt', AttemptSchema);
