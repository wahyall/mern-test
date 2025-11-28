import mongoose, { Document, Schema } from 'mongoose';

export interface IScheduledEmail extends Document {
  email: string;
  date: Date;
  description: string;
  userId: mongoose.Types.ObjectId;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: Date;
}

const scheduledEmailSchema = new Schema<IScheduledEmail>({
  email: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending',
  },
  sentAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

export default mongoose.model<IScheduledEmail>('ScheduledEmail', scheduledEmailSchema);
