import mongoose from 'mongoose';
import { stringIdField } from './common.js';

const researchSourceSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, default: '', index: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, default: '', trim: true },
    sourceType: {
      type: String,
      enum: ['official', 'encyclopedia', 'interview', 'database', 'creator_note', 'user_upload', 'secondary'],
      default: 'encyclopedia',
    },
    notes: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['verified', 'partial', 'unverified'],
      default: 'verified',
    },
    confidenceLevel: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'high',
    },
    lastChecked: { type: Date, default: Date.now },
    addedBy: { type: String, default: 'system' },
  },
  { timestamps: true }
);

export const ResearchSource = mongoose.model('ResearchSource', researchSourceSchema);
