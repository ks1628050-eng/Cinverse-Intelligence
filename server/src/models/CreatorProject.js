import mongoose from 'mongoose';
import { stringIdField } from './common.js';

const releasePlanItemSchema = new mongoose.Schema(
  {
    ...stringIdField,
    title: { type: String, required: true },
    format: { type: String, enum: ['movie', 'series', 'special'], default: 'movie' },
    phase: { type: String, default: 'Phase 1' },
    plannedDate: { type: String, default: '' },
    inUniverseDate: { type: String, default: '' },
    status: { type: String, enum: ['concept', 'outline', 'drafting', 'locked'], default: 'concept' },
    synopsis: { type: String, default: '' },
    storyArc: { type: String, default: '' },
    characters: { type: [String], default: [] },
  },
  { _id: true }
);

const creatorProjectSchema = new mongoose.Schema(
  {
    ...stringIdField,
    ownerId: { type: String, required: true, index: true },
    universeId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    genre: { type: String, default: 'Sci-Fi' },
    continuityRules: { type: [String], default: [] },
    releasePlan: { type: [releasePlanItemSchema], default: [] },
    notes: { type: String, default: '' },
    visibility: { type: String, enum: ['private', 'shared'], default: 'private' },
  },
  { timestamps: true }
);

export const CreatorProject = mongoose.model('CreatorProject', creatorProjectSchema);
