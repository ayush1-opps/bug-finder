import mongoose, { Schema, Document, Types } from 'mongoose';

export type ProjectStatus = 'active' | 'completed' | 'on-hold' | 'archived';

export interface IMilestone {
  title: string;
  description: string;
  dueDate: Date;
  completed: boolean;
}

export interface IProject extends Document {
  name: string;
  description: string;
  url: string;
  status: ProjectStatus;
  owner: Types.ObjectId;
  team: Types.ObjectId[];
  tags: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  startDate: Date;
  endDate: Date | null;
  milestones: IMilestone[];
  progress: number;
  settings: {
    isPublic: boolean;
    allowComments: boolean;
    autoAssign: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const milestoneSchema = new Schema<IMilestone>({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  dueDate: { type: Date, required: true },
  completed: { type: Boolean, default: false },
});

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    url: { type: String, default: '' },
    status: { type: String, enum: ['active', 'completed', 'on-hold', 'archived'], default: 'active' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    team: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    tags: [{ type: String, trim: true }],
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    milestones: [milestoneSchema],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    settings: {
      isPublic: { type: Boolean, default: false },
      allowComments: { type: Boolean, default: true },
      autoAssign: { type: Boolean, default: false },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

projectSchema.index({ owner: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ name: 'text', description: 'text' });
projectSchema.index({ createdAt: -1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
