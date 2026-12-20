import mongoose from 'mongoose';
import { provenanceFields, stringIdField } from './common.js';

const relationshipSchema = new mongoose.Schema(
  {
    ...stringIdField,
    universeId: { type: String, required: true, index: true },
    sourceId: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['movie', 'series', 'character', 'event', 'location', 'story_arc'],
      required: true,
    },
    sourceLabel: { type: String, required: true },
    targetId: { type: String, required: true },
    targetType: {
      type: String,
      enum: ['movie', 'series', 'character', 'event', 'location', 'story_arc'],
      required: true,
    },
    targetLabel: { type: String, required: true },
    relationType: {
      type: String,
      enum: [
        'character_appearance',
        'direct_sequel',
        'prequel',
        'crossover',
        'shared_event',
        'storyline_continuation',
        'alternate_timeline',
        'family',
        'ally',
        'rival',
        'mentor',
        'post_credit_link',
      ],
      required: true,
    },
    description: { type: String, default: '' },
    isHypothetical: { type: Boolean, default: false },
    ownerId: { type: String, default: null },
    ...provenanceFields,
  },
  { timestamps: true }
);

export const Relationship = mongoose.model('Relationship', relationshipSchema);
