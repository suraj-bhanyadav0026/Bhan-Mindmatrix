import mongoose, { Schema, Document } from 'mongoose';

export interface IPasswordResetTokenDocument extends Document {
  tokenHash: string;
  userId: mongoose.Types.ObjectId;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

const PasswordResetTokenSchema = new Schema<IPasswordResetTokenDocument>(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 } // Auto-purge after expiry (15 mins)
    },
    used: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export const PasswordResetToken = mongoose.model<IPasswordResetTokenDocument>('PasswordResetToken', PasswordResetTokenSchema);
