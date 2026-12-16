import mongoose, { Schema, Document } from 'mongoose';
import { WorldSlug } from '@bhan-mindmatrix/shared';

export interface IStudentProfileDocument extends Document {
  userId: mongoose.Types.ObjectId;
  displayName: string;
  avatarId: string;
  ageGroup: '7-9' | '10-12' | '13-15' | '16+';
  gradeLevel: number;
  xpTotal: number;
  level: number;
  streakDays: number;
  lastActiveAt: Date;
  guardianId?: mongoose.Types.ObjectId;
  classId?: mongoose.Types.ObjectId;
  preferredWorlds?: WorldSlug[];
  onboardingCompleted?: boolean;
  createdAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfileDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    displayName: {
      type: String,
      required: true,
      trim: true
    },
    avatarId: {
      type: String,
      default: 'astronaut-cyan'
    },
    ageGroup: {
      type: String,
      enum: ['7-9', '10-12', '13-15', '16+'],
      default: '10-12'
    },
    gradeLevel: {
      type: Number,
      default: 7
    },
    xpTotal: {
      type: Number,
      default: 0,
      index: true
    },
    level: {
      type: Number,
      default: 1
    },
    streakDays: {
      type: Number,
      default: 1
    },
    lastActiveAt: {
      type: Date,
      default: Date.now
    },
    guardianId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    classId: {
      type: Schema.Types.ObjectId
    },
    preferredWorlds: {
      type: [String],
      default: []
    },
    onboardingCompleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export const StudentProfile = mongoose.model<IStudentProfileDocument>('StudentProfile', StudentProfileSchema);
