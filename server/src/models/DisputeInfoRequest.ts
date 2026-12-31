import { Schema, model, type Document, type Types } from 'mongoose';

export interface IDisputeInfoRequest extends Document {
  dispute: Types.ObjectId;
  requestedBy: Types.ObjectId;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const disputeInfoRequestSchema = new Schema<IDisputeInfoRequest>(
  {
    dispute: {
      type: Schema.Types.ObjectId,
      ref: 'Dispute',
      required: [true, 'Dispute reference is required'],
      index: true,
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requesting user is required'],
    },
    message: {
      type: String,
      required: [true, 'Request message is required'],
      trim: true,
      minlength: [1, 'Request message cannot be empty'],
      maxlength: [5000, 'Request message cannot exceed 5000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        delete obj.__v;
        return obj;
      },
    },
  }
);

export const DisputeInfoRequest = model<IDisputeInfoRequest>(
  'DisputeInfoRequest',
  disputeInfoRequestSchema
);
