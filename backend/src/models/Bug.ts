import mongoose, { Schema, Document, Types } from 'mongoose';

export type BugStatus = 'open' | 'in-progress' | 'resolved' | 'closed' | 'reopened';
export type BugPriority = 'low' | 'medium' | 'high' | 'critical';
export type BugSeverity = 'minor' | 'major' | 'critical' | 'blocker';
export type BugCategory = 'ui' | 'functionality' | 'performance' | 'security' | 'accessibility' | 'seo' | 'compatibility' | 'other';

export interface IBug extends Document {
  title: string;
  description: string;
  stepsToReproduce: string;
  expectedBehavior: string;
  actualBehavior: string;
  status: BugStatus;
  priority: BugPriority;
  severity: BugSeverity;
  category: BugCategory;
  project: Types.ObjectId;
  reporter: Types.ObjectId;
  assignee: Types.ObjectId | null;
  labels: string[];
  attachments: { filename: string; originalName: string; mimetype: string; size: number; url: string }[];
  dueDate: Date | null;
  resolvedAt: Date | null;
  environment: {
    browser: string;
    os: string;
    device: string;
    screenResolution: string;
    url: string;
  };
  history: {
    field: string;
    oldValue: string;
    newValue: string;
    changedBy: Types.ObjectId;
    changedAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const bugSchema = new Schema<IBug>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    stepsToReproduce: { type: String, default: '' },
    expectedBehavior: { type: String, default: '' },
    actualBehavior: { type: String, default: '' },
    status: { type: String, enum: ['open', 'in-progress', 'resolved', 'closed', 'reopened'], default: 'open' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    severity: { type: String, enum: ['minor', 'major', 'critical', 'blocker'], default: 'major' },
    category: {
      type: String,
      enum: ['ui', 'functionality', 'performance', 'security', 'accessibility', 'seo', 'compatibility', 'other'],
      default: 'functionality',
    },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    labels: [{ type: String, trim: true }],
    attachments: [
      {
        filename: String,
        originalName: String,
        mimetype: String,
        size: Number,
        url: String,
      },
    ],
    dueDate: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    environment: {
      browser: { type: String, default: '' },
      os: { type: String, default: '' },
      device: { type: String, default: '' },
      screenResolution: { type: String, default: '' },
      url: { type: String, default: '' },
    },
    history: [
      {
        field: String,
        oldValue: String,
        newValue: String,
        changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

bugSchema.index({ project: 1, status: 1 });
bugSchema.index({ assignee: 1 });
bugSchema.index({ reporter: 1 });
bugSchema.index({ priority: 1, severity: 1 });
bugSchema.index({ title: 'text', description: 'text' });
bugSchema.index({ createdAt: -1 });

export const Bug = mongoose.model<IBug>('Bug', bugSchema);
