import mongoose, { Schema, Document } from 'mongoose';
import { WorldSlug, DifficultyTier } from '@bhan-mindmatrix/shared';

export interface IQuestionDocument extends Document {
  gameSlug: string;
  subject: WorldSlug;
  topic: string;
  subtopic: string;
  cognitiveSkill: string;
  difficultyTier: DifficultyTier;
  content: Record<string, any>;
  solution: any;
  hints: Array<{
    level: 1 | 2 | 3;
    hintText: string;
    visualCueUrl?: string;
  }>;
  explanation: string;
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestionDocument>(
  {
    gameSlug: {
      type: String,
      required: true,
      index: true
    },
    subject: {
      type: String,
      enum: ['math', 'science', 'code', 'bio', 'discovery', 'creative'],
      required: true,
      index: true
    },
    topic: {
      type: String,
      required: true
    },
    subtopic: {
      type: String,
      required: true
    },
    cognitiveSkill: {
      type: String,
      required: true,
      index: true
    },
    difficultyTier: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
      index: true
    },
    content: {
      type: Schema.Types.Mixed,
      required: true
    },
    solution: {
      type: Schema.Types.Mixed,
      required: true
    },
    hints: [
      {
        level: { type: Number, enum: [1, 2, 3], required: true },
        hintText: { type: String, required: true },
        visualCueUrl: { type: String }
      }
    ],
    explanation: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

QuestionSchema.index({ gameSlug: 1, difficultyTier: 1 });

export const Question = mongoose.model<IQuestionDocument>('Question', QuestionSchema);
