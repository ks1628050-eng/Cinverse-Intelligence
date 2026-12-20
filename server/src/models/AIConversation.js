import mongoose from 'mongoose';
import { stringIdField } from './common.js';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    agentUsed: { type: String, default: '' },
    mode: { type: String, default: 'demo-grounded' },
    structured: { type: mongoose.Schema.Types.Mixed, default: null },
    sources: { type: [mongoose.Schema.Types.Mixed], default: [] },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const aiConversationSchema = new mongoose.Schema(
  {
    ...stringIdField,
    userId: { type: String, required: true, index: true },
    title: { type: String, default: 'New Research Session' },
    universeSlug: { type: String, default: '' },
    projectId: { type: String, default: '' },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
);

export const AIConversation = mongoose.model('AIConversation', aiConversationSchema);
