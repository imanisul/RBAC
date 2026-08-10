import mongoose, { Schema, Document } from 'mongoose';
import { ProjectStatus, PROJECT_STATUS_VALUES } from '../config/constants';

export interface IProjectDocument extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  status: ProjectStatus;
  createdBy: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProjectDocument>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [200, 'Project name must be at most 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description must be at most 2000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUS_VALUES,
        message: 'Status must be one of: ' + PROJECT_STATUS_VALUES.join(', '),
      },
      default: ProjectStatus.PLANNING,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: any, ret: Record<string, any>) {
        ret.__v = undefined;
        return ret;
      },
    },
  }
);

// Indexes
projectSchema.index({ createdBy: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ members: 1 });
projectSchema.index({ createdAt: -1 });

export const Project = mongoose.model<IProjectDocument>('Project', projectSchema);
