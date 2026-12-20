import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const movieSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    releaseDate: { type: String, default: '' },
    releaseYear: { type: Number, default: null },
    inUniverseDate: { type: String, default: 'Unknown' },
    chronologyOrder: { type: Number, default: 999 },
    releaseOrder: { type: Number, default: 999 },
    phase: { type: String, default: '' },
    director: { type: String, default: '' },
    runtimeMinutes: { type: Number, default: null },
    synopsis: { type: String, default: '' },
    postCreditNotes: { type: String, default: '' },
    storyArcIds: { type: [String], default: [] },
    characterIds: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Movie = mongoose.model('Movie', movieSchema);
