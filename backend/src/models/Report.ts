import mongoose, { Schema, Document, Types } from 'mongoose';

export type ReportType = 'bug' | 'improvement' | 'performance' | 'accessibility' | 'seo' | 'summary';

export interface IReport extends Document {
  title: string;
  type: ReportType;
  project: Types.ObjectId;
  generatedBy: Types.ObjectId;
  content: {
    summary: string;
    details: Record<string, unknown>;
    metrics: Record<string, number>;
    recommendations: string[];
  };
  format: 'pdf' | 'csv' | 'json';
  fileUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['bug', 'improvement', 'performance', 'accessibility', 'seo', 'summary'], required: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    generatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: {
      summary: { type: String, default: '' },
      details: { type: Schema.Types.Mixed, default: {} },
      metrics: { type: Schema.Types.Mixed, default: {} },
      recommendations: [{ type: String }],
    },
    format: { type: String, enum: ['pdf', 'csv', 'json'], default: 'json' },
    fileUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

reportSchema.index({ project: 1, type: 1 });
reportSchema.index({ generatedBy: 1 });
reportSchema.index({ createdAt: -1 });

export const Report = mongoose.model<IReport>('Report', reportSchema);
