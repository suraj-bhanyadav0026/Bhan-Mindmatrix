import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '@bhan-mindmatrix/shared';

export interface IUserDocument extends Document {
  email: string;
  passwordHash: string;
  role: UserRole;
  status: 'active' | 'pending_consent' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required']
    },
    role: {
      type: String,
      enum: ['student', 'parent', 'teacher', 'researcher', 'admin'],
      default: 'student',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['active', 'pending_consent', 'suspended'],
      default: 'pending_consent',
      required: true
    }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUserDocument>('User', UserSchema);
