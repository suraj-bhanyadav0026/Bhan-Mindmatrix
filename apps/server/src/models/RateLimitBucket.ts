import mongoose, { Schema, Document } from 'mongoose';

export interface IRateLimitBucketDocument extends Document {
  key: string;
  hits: number;
  resetTime: Date;
}

const RateLimitBucketSchema = new Schema<IRateLimitBucketDocument>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    hits: {
      type: Number,
      required: true,
      default: 1
    },
    resetTime: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  {
    versionKey: false
  }
);

export const RateLimitBucket = mongoose.model<IRateLimitBucketDocument>('RateLimitBucket', RateLimitBucketSchema);
