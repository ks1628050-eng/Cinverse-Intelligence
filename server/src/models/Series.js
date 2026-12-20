import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const seriesSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    releaseDate: { type: String, default: '' },
    releaseYear: { type: Number, default: null },
    endYear: { type: Number, default: null },
    seasons: { type: Number, default: 1 },
    episodes: { type: Number, default: 1 },
    inUniverseDate: { type: String, default: 'Unknown' },
    chronologyOrder: { type: Number, default: 999 },
    releaseOrder: { type: Number, default: 999 },
    phase: { type: String, default: '' },
    creator: { type: String, default: '' },
    synopsis: { type: String, default: '' },
    storyArcIds: { type: [String], default: [] },
    characterIds: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Series = mongoose.model('Series', seriesSchema);
