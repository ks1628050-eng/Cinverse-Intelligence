import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const eventSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    inUniverseDate: { type: String, default: 'Unknown' },
    chronologyOrder: { type: Number, default: 999 },
    timelineBranch: { type: String, default: 'Prime Timeline' },
    isFlashback: { type: Boolean, default: false },
    description: { type: String, default: '' },
    impact: { type: String, default: '' },
    sourceTitleId: { type: String, default: '' },
    sourceTitleName: { type: String, default: '' },
    characterIds: { type: [String], default: [] },
    connectedEventIds: { type: [String], default: [] },
    storyArcId: { type: String, default: '' },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Event = mongoose.model('Event', eventSchema);
