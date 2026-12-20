import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const characterSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    alias: { type: String, default: '', trim: true },
    role: { type: String, default: 'Major Character' },
    status: { type: String, default: 'Active' },
    speciesOrOrigin: { type: String, default: '' },
    firstAppearance: { type: String, default: '' },
    appearances: { type: [String], default: [] },
    biography: { type: String, default: '' },
    developmentArc: { type: [String], default: [] },
    importantEvents: { type: [String], default: [] },
    crossFranchiseLinks: { type: [String], default: [] },
    avatarAccent: { type: String, default: '#38bdf8' },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Character = mongoose.model('Character', characterSchema);
