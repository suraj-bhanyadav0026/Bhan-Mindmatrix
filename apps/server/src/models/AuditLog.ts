import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '@bhan-mindmatrix/shared';

export interface IAuditLogDocument extends Document {
  actorId?: mongoose.Types.ObjectId;
  actorRole?: UserRole;
  action: string;
  targetResource: string;
  resourceId?: string;
  ipAddress: string;
  userAgent?: string;
  status: 'success' | 'failure' | 'blocked';
  details?: Record<string, any>;
  timestamp: Date;
}

const AuditLogSchema = new Schema<IAuditLogDocument>(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    actorRole: {
      type: String,
      index: true
    },
    action: {
      type: String,
      required: true,
      index: true
    },
    targetResource: {
      type: String,
      required: true
    },
    resourceId: {
      type: String
    },
    ipAddress: {
      type: String,
      required: true
    },
    userAgent: {
      type: String
    },
    status: {
      type: String,
      enum: ['success', 'failure', 'blocked'],
      required: true
    },
    details: {
      type: Schema.Types.Mixed
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: false } // Immutable audit logs
);

export const AuditLog = mongoose.model<IAuditLogDocument>('AuditLog', AuditLogSchema);
