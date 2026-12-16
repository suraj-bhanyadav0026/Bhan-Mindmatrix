import mongoose, { Schema, Document } from 'mongoose';

export interface IAchievementDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  achievementId: string;
  unlockedAt: Date;
  xpAwarded: number;
  createdAt: Date;
}

const AchievementSchema = new Schema<IAchievementDocument>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    achievementId: {
      type: String,
      required: true,
      index: true
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    },
    xpAwarded: {
      type: Number,
      required: true,
      default: 0
    }
  },
  { timestamps: true }
);

// Compound unique index to prevent duplicate achievement awards
AchievementSchema.index({ studentId: 1, achievementId: 1 }, { unique: true });

export const Achievement = mongoose.model<IAchievementDocument>('Achievement', AchievementSchema);
