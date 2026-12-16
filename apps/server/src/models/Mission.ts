import mongoose, { Schema, Document } from 'mongoose';
import { MissionStatus, MissionFrequency } from '@bhan-mindmatrix/shared';

export interface IMissionDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  missionTemplateId: string;
  frequency: MissionFrequency;
  status: MissionStatus;
  progress: number;
  target: number;
  assignedAt: Date;
  completedAt?: Date;
  expiresAt: Date;
  xpAwarded: number;
  createdAt: Date;
}

const MissionSchema = new Schema<IMissionDocument>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    missionTemplateId: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly'],
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'expired'],
      default: 'active',
      index: true
    },
    progress: {
      type: Number,
      default: 0
    },
    target: {
      type: Number,
      required: true
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: {
      type: Date
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    xpAwarded: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

MissionSchema.index({ studentId: 1, status: 1 });

export const Mission = mongoose.model<IMissionDocument>('Mission', MissionSchema);
