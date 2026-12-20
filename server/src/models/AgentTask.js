import mongoose from 'mongoose';
import { stringIdField } from './common.js';

const agentTaskSchema = new mongoose.Schema(
  {
    ...stringIdField,
    agentName: { type: String, required: true, index: true },
    orchestratedBy: { type: String, default: 'master_orchestrator' },
    userId: { type: String, default: 'anonymous' },
    universeId: { type: String, default: '' },
    projectId: { type: String, default: '' },
    inputQuery: { type: String, required: true },
    executionMode: { type: String, enum: ['live-llm', 'demo-grounded'], default: 'demo-grounded' },
    status: { type: String, enum: ['completed', 'failed'], default: 'completed' },
    outputSummary: { type: String, default: '' },
    structuredOutput: { type: mongoose.Schema.Types.Mixed, default: null },
    durationMs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const AgentTask = mongoose.model('AgentTask', agentTaskSchema);
