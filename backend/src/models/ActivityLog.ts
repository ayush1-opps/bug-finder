import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IActivityLog extends Document {
  user: Types.ObjectId;
  action: string;
  entityType: 'bug' | 'project' | 'report' | 'user' | 'comment' | 'system';
  entityId: Types.ObjectId | null;
  details: string;
  metadata: Record<string, unknown>;
  ipAddress: string;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    entityType: { type: String, enum: ['bug', 'project', 'report', 'user', 'comment', 'system'], required: true },
    entityId: { type: Schema.Types.ObjectId, default: null },
    details: { type: String, default: '' },
    metadata: { type: Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ entityType: 1, entityId: 1 });
activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
