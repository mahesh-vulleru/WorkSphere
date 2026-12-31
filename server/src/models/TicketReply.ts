import { Schema, model, type Document, type Types } from 'mongoose';

export interface ITicketReply extends Document {
  ticket: Types.ObjectId;
  author: Types.ObjectId;
  message: string;
  isInternal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ticketReplySchema = new Schema<ITicketReply>(
  {
    ticket: {
      type: Schema.Types.ObjectId,
      ref: 'Ticket',
      required: [true, 'Ticket reference is required'],
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
    },
    message: {
      type: String,
      required: [true, 'Reply message is required'],
      trim: true,
      minlength: [1, 'Reply message cannot be empty'],
      maxlength: [5000, 'Reply message cannot exceed 5000 characters'],
    },
    isInternal: {
      type: Boolean,
      default: false,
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

export const TicketReply = model<ITicketReply>('TicketReply', ticketReplySchema);
