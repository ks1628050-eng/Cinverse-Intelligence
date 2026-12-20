import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const timelineEntrySchema = new mongoose.Schema(
  {
    itemId: { type: String, default: '' },
    itemType: {
      type: String,
      enum: ['movie', 'series', 'event', 'character_milestone'],
      default: 'movie',
    },
    title: { type: String, required: true },
    releaseDate: { type: String, default: '' },
    inUniverseDate: { type: String, default: 'Unknown' },
    order: { type: Number, required: true },
    branch: { type: String, default: 'Prime Timeline' },
    summary: { type: String, default: '' },
    characters: { type: [String], default: [] },
    connectedStories: { type: [String], default: [] },
    storyArc: { type: String, default: '' },
    isFlashback: { type: Boolean, default: false },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    timelineType: {
      type: String,
      enum: ['release', 'chronological', 'character', 'event'],
      required: true,
    },
    description: { type: String, default: '' },
    entries: { type: [timelineEntrySchema], default: [] },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Timeline = mongoose.model('Timeline', timelineSchema);
