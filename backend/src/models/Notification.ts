import mongoose, { Schema, Document, Types } from 'mongoose';

export type NotificationType = 'bug_assigned' | 'bug_updated' | 'bug_commented' | 'project_invited' | 'report_ready' | 'mention' | 'system';

export interface INotification extends Document {
  recipient: Types.ObjectId;
  sender: Types.ObjectId | null;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    type: {
      type: String,
      enum: ['bug_assigned', 'bug_updated', 'bug_commented', 'project_invited', 'report_ready', 'mention', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
