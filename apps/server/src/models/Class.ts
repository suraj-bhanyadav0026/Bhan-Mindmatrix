import mongoose, { Schema, Document } from 'mongoose';

export interface IClassDocument extends Document {
  teacherId: mongoose.Types.ObjectId;
  className: string;
  gradeLevel: number;
  academicYear: string;
  studentIds: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ClassSchema = new Schema<IClassDocument>(
  {
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    className: {
      type: String,
      required: true,
      trim: true
    },
    gradeLevel: {
      type: Number,
      required: true
    },
    academicYear: {
      type: String,
      default: '2026-2027'
    },
    studentIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'StudentProfile'
      }
    ]
  },
  { timestamps: true }
);

export const Class = mongoose.model<IClassDocument>('Class', ClassSchema);
