import { Schema, model, type Document } from 'mongoose';

export interface IProjectMilestone {
  title: string;
  status: string;
  amount?: number;
  dueDate?: Date;
}

export interface IProject extends Document {
  title: string;
  description?: string;
  clientName: string;
  clientEmail?: string;
  freelancerName?: string | null;
  freelancerEmail?: string;
  budget?: number;
  status: string;
  startDate?: Date;
  deadline?: Date;
  milestones: IProjectMilestone[];
  createdAt: Date;
  updatedAt: Date;
}

const milestoneSchema = new Schema<IProjectMilestone>({
  title: { type: String, required: true, trim: true },
  status: { type: String, default: 'Pending' },
  amount: { type: Number },
  dueDate: { type: Date },
});

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, trim: true },
    freelancerName: { type: String, trim: true, default: null },
    freelancerEmail: { type: String, trim: true },
    budget: { type: Number },
    status: { type: String, default: 'Active' },
    startDate: { type: Date },
    deadline: { type: Date },
    milestones: { type: [milestoneSchema], default: [] },
  },
  { timestamps: true }
);

export const Project = model<IProject>('Project', projectSchema);
