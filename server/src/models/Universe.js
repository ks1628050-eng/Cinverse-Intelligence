import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const universeSchema = new mongoose.Schema(
  {
    ...stringIdField,
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, default: '', trim: true },
    studio: { type: String, default: '' },
    overview: { type: String, required: true },
    continuityModel: {
      type: String,
      enum: ['single_timeline', 'multiverse', 'branched_eras', 'layered_canon', 'custom'],
      default: 'single_timeline',
    },
    continuityRules: { type: [String], default: [] },
    phases: { type: [String], default: [] },
    genres: { type: [String], default: [] },
    accentColor: { type: String, default: '#7c3aed' },
    coverGradient: { type: String, default: 'from-violet-900/60 via-slate-900 to-blue-950/60' },
    isOriginal: { type: Boolean, default: false },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Universe = mongoose.model('Universe', universeSchema);
