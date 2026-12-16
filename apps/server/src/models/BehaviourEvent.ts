import mongoose, { Schema, Document } from 'mongoose';
import { BehavioralEventType } from '@bhan-mindmatrix/shared';

export interface IBehaviourEventDocument extends Document {
  sessionId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  questionId: string;
  eventType: BehavioralEventType;
  clientTimestamp: number;
  serverTimestamp: Date;
  metadata?: Record<string, any>;
}

const BehaviourEventSchema = new Schema<IBehaviourEventDocument>(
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
    eventType: {
      type: String,
      required: true,
      index: true
    },
    clientTimestamp: {
      type: Number,
      required: true
    },
    serverTimestamp: {
      type: Date,
      default: Date.now,
      index: true
    },
    metadata: {
      type: Schema.Types.Mixed
    }
  },
  {
    timestamps: false // Immutable append-only telemetry stream
  }
);

BehaviourEventSchema.index({ sessionId: 1, serverTimestamp: 1 });

export const BehaviourEvent = mongoose.model<IBehaviourEventDocument>('BehaviourEvent', BehaviourEventSchema);
