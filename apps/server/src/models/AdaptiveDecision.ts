import mongoose, { Schema, Document } from 'mongoose';
import { DifficultyTier } from '@bhan-mindmatrix/shared';

export interface IAdaptiveDecisionDocument extends Document {
  sessionId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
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

const AdaptiveDecisionSchema = new Schema<IAdaptiveDecisionDocument>(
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
    priorTier: {
      type: Number,
      required: true
    },
    newTier: {
      type: Number,
      required: true
    },
    actionTaken: {
      type: String,
      enum: ['increase', 'decrease', 'maintain', 'scaffold_practice'],
      required: true
    },
    performanceSnapshot: {
      rollingAccuracy: { type: Number, required: true },
      windowSize: { type: Number, required: true },
      consecutiveErrors: { type: Number, required: true }
    },
    ruleId: {
      type: String,
      required: true
    },
    decisionReason: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: false }
);

export const AdaptiveDecision = mongoose.model<IAdaptiveDecisionDocument>('AdaptiveDecision', AdaptiveDecisionSchema);
