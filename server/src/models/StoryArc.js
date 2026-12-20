import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const storyArcSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    eraOrPhase: { type: String, default: '' },
    summary: { type: String, default: '' },
    themes: { type: [String], default: [] },
    entryTitle: { type: String, default: '' },
    climaxTitle: { type: String, default: '' },
    includedTitleIds: { type: [String], default: [] },
    narrativeTechniques: { type: [String], default: [] },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const StoryArc = mongoose.model('StoryArc', storyArcSchema);
