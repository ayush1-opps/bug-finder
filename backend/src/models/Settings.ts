import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISettings extends Document {
  user: Types.ObjectId;
  general: {
    language: string;
    timezone: string;
    dateFormat: string;
  };
  notifications: {
    email: boolean;
    inApp: boolean;
    bugAssigned: boolean;
    bugUpdated: boolean;
    bugCommented: boolean;
    projectInvited: boolean;
    reportReady: boolean;
    weeklyDigest: boolean;
  };
  display: {
    theme: 'light' | 'dark' | 'system';
    density: 'comfortable' | 'compact';
    sidebarCollapsed: boolean;
    itemsPerPage: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    general: {
      language: { type: String, default: 'en' },
      timezone: { type: String, default: 'UTC' },
      dateFormat: { type: String, default: 'MM/DD/YYYY' },
    },
    notifications: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
      bugAssigned: { type: Boolean, default: true },
      bugUpdated: { type: Boolean, default: true },
      bugCommented: { type: Boolean, default: true },
      projectInvited: { type: Boolean, default: true },
      reportReady: { type: Boolean, default: true },
      weeklyDigest: { type: Boolean, default: false },
    },
    display: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'dark' },
      density: { type: String, enum: ['comfortable', 'compact'], default: 'comfortable' },
      sidebarCollapsed: { type: Boolean, default: false },
      itemsPerPage: { type: Number, default: 20 },
    },
  },
  { timestamps: true }
);

settingsSchema.index({ user: 1 });

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
