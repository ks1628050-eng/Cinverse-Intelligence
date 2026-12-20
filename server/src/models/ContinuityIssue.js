import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const continuityIssueSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['date_conflict', 'character_inconsistency', 'history_conflict', 'retcon', 'unexplained_change', 'missing_link'],
      default: 'date_conflict',
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'confirmed', 'disputed', 'resolved'],
      default: 'open',
    },
    description: { type: String, required: true },
    evidence: { type: [String], default: [] },
    affectedTitles: { type: [String], default: [] },
    resolutionNote: { type: String, default: '' },
    detectedBy: { type: String, default: 'continuity_analysis_agent' },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const ContinuityIssue = mongoose.model('ContinuityIssue', continuityIssueSchema);
