import { Schema, model, type Document } from 'mongoose';

export type JobStatus = 'Pending' | 'Approved' | 'Rejected' | 'Published' | 'Closed' | 'Flagged' | 'Hidden';

export interface IJob extends Document {
  title: string;
  description: string;
  clientName: string;
  clientEmail?: string;
  category: string;
  skills: string[];
  budgetMin?: number;
  budgetMax?: number;
  budget?: number;
  budgetType: 'Fixed' | 'Hourly';
  deadline?: Date;
  status: JobStatus;
  hidden: boolean;
  reported: boolean;
  rejectionReason?: string;
  hideReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, trim: true },
    category: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    budgetMin: { type: Number },
    budgetMax: { type: Number },
    budget: { type: Number },
    budgetType: { type: String, enum: ['Fixed', 'Hourly'], default: 'Fixed' },
    deadline: { type: Date },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Published', 'Closed', 'Flagged', 'Hidden'],
      default: 'Pending',
    },
    hidden: { type: Boolean, default: false },
    reported: { type: Boolean, default: false },
    rejectionReason: { type: String, trim: true },
    hideReason: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Job = model<IJob>('Job', jobSchema);
