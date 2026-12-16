import mongoose, { Schema, Document } from 'mongoose';
import { DifficultyTier, SessionType } from '@bhan-mindmatrix/shared';

export interface IGameSessionDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  gameSlug: string;
  sessionType: SessionType;
  startingTier: DifficultyTier;
  currentTier: DifficultyTier;
  endingTier?: DifficultyTier;
  totalQuestions: number;
  totalCorrect: number;
  durationSeconds: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  enjoymentRating?: number; // 1 to 5 normalized via (r - 1) / 4
  ratingCollectedAt?: Date;
  startedAt: Date;
  completedAt?: Date;
}

const GameSessionSchema = new Schema<IGameSessionDocument>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true
    },
    gameSlug: {
      type: String,
      required: true,
      index: true
    },
    sessionType: {
      type: String,
      enum: ['voluntary', 'assigned_mission', 'retention_check', 'transfer_test'],
      default: 'voluntary',
      index: true
    },
    startingTier: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    currentTier: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    endingTier: {
      type: Number,
      min: 1,
      max: 5
    },
    totalQuestions: {
      type: Number,
      default: 0
    },
    totalCorrect: {
      type: Number,
      default: 0
    },
    durationSeconds: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
      index: true
    },
    enjoymentRating: {
      type: Number,
      min: 1,
      max: 5
    },
    ratingCollectedAt: {
      type: Date
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

export const GameSession = mongoose.model<IGameSessionDocument>('GameSession', GameSessionSchema);
