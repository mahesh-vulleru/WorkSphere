import { Schema, model, type Document } from 'mongoose';

export interface IDisputeAttachment {
  name: string;
  url: string;
}

export interface IDispute extends Document {
  projectTitle?: string;
  projectId?: string;
  clientName?: string;
  clientEmail?: string;
  freelancerName?: string;
  freelancerEmail?: string;
  reason?: string;
  description?: string;
  status: string;
  decisionOutcome?: string;
  decisionNotes?: string;
  decidedAt?: Date;
  attachments: IDisputeAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new Schema<IDisputeAttachment>({
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
});

const disputeSchema = new Schema<IDispute>(
  {
    projectTitle: { type: String, trim: true },
    projectId: { type: String, trim: true },
    clientName: { type: String, trim: true },
    clientEmail: { type: String, trim: true },
    freelancerName: { type: String, trim: true },
    freelancerEmail: { type: String, trim: true },
    reason: { type: String, trim: true },
    description: { type: String, trim: true },
    status: { type: String, default: 'Open' },
    decisionOutcome: { type: String, trim: true },
    decisionNotes: { type: String, trim: true },
    decidedAt: { type: Date },
    attachments: { type: [attachmentSchema], default: [] },
  },
  { timestamps: true }
);

export const Dispute = model<IDispute>('Dispute', disputeSchema);
