import mongoose, { Schema, Document } from 'mongoose';

export interface IConsentRecordDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  guardianEmail: string;
  guardianRelationship: 'parent' | 'legal_guardian' | 'school_proxy';
  consentType: 'coppa_digital' | 'dpdp_digital' | 'gdpr_k' | 'school_proxy';
  status: 'granted' | 'revoked' | 'pending';
  purpose: string;
  verificationMethod: 'digital_parent_token' | 'school_official_link';
  ipAddress: string;
  verificationToken: string;
  expiresAt?: Date;
  grantedAt?: Date;
  revokedAt?: Date;
  termsVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

const ConsentRecordSchema = new Schema<IConsentRecordDocument>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentProfile',
      required: true,
      index: true
    },
    guardianEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    guardianRelationship: {
      type: String,
      enum: ['parent', 'legal_guardian', 'school_proxy'],
      default: 'parent'
    },
    consentType: {
      type: String,
      enum: ['coppa_digital', 'dpdp_digital', 'gdpr_k', 'school_proxy'],
      default: 'dpdp_digital'
    },
    status: {
      type: String,
      enum: ['granted', 'revoked', 'pending'],
      default: 'pending',
      index: true
    },
    purpose: {
      type: String,
      default: 'Educational cognitive assessment, interest discovery, and adaptive learning challenge recommendation.'
    },
    verificationMethod: {
      type: String,
      enum: ['digital_parent_token', 'school_official_link'],
      default: 'digital_parent_token'
    },
    ipAddress: {
      type: String,
      required: true
    },
    verificationToken: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date
    },
    grantedAt: {
      type: Date
    },
    revokedAt: {
      type: Date
    },
    termsVersion: {
      type: String,
      default: '1.0.0'
    }
  },
  { timestamps: true }
);

export const ConsentRecord = mongoose.model<IConsentRecordDocument>('ConsentRecord', ConsentRecordSchema);
