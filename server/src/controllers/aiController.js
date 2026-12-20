import { AGENT_REGISTRY, orchestrateRequest } from '../agents/masterOrchestrator.js';
import { runCineverseToolAgent, cineverseTools } from '../agents/cineverseToolAgent.js';
import { isAiGatewayConfigured } from '../config/env.js';
import {
  createRecord,
  findByIdRecord,
  listRecords,
  updateRecord,
} from '../services/dataService.js';
import { getAiModeInfo } from '../services/llmProvider.js';

export async function getAgentsInfo(_req, res) {
  const agents = Object.entries(AGENT_REGISTRY).map(([id, info]) => ({
    id,
    label: info.label,
    description: info.description,
  }));
  res.json({
    orchestrator: 'master_orchestrator',
    aiMode: getAiModeInfo(),
    sdkAgent: {
      available: isAiGatewayConfigured(),
      model: getAiModeInfo().model,
      tools: Object.keys(cineverseTools),
    },
    agents,
  });
}

export async function runSdkAgentEndpoint(req, res) {
  const { query, universeSlug = '', projectId = '' } = req.body;
  if (!isAiGatewayConfigured()) {
    return res.status(503).json({
      error:
        'Vercel AI Gateway is not configured. Set AI_GATEWAY_API_KEY (or deploy on Vercel with OIDC) on the backend to run ToolLoopAgent live.',
      tools: Object.keys(cineverseTools),
    });
  }
  const response = await runCineverseToolAgent({
    query,
    universeSlug,
    userId: req.user?.id || 'guest-session',
    projectId,
  });
  return res.json({ response });
}

export async function chatWithAssistant(req, res) {
  const { message, universeSlug = '', projectId = '', conversationId = '', forcedAgent = '' } = req.body;
  const userId = req.user?.id || 'guest-session';

  const result = await orchestrateRequest({
    query: message,
    universeSlug,
    userId,
    projectId,
    forcedAgent,
  });

  let conversation = null;
  if (req.user) {
    const userMsg = { role: 'user', content: message, timestamp: new Date().toISOString() };
    const assistantMsg = {
      role: 'assistant',
      content: result.summary,
      agentUsed: result.selectedAgent,
      mode: result.mode,
      structured: result,
      sources: result.sources || [],
      timestamp: new Date().toISOString(),
    };
    if (conversationId) {
      const existing = await findByIdRecord('aiConversations', conversationId);
      if (existing && existing.userId === req.user.id) {
        conversation = await updateRecord('aiConversations', existing.id, {
          messages: [...(existing.messages || []), userMsg, assistantMsg],
        });
      }
    }
    if (!conversation) {
      conversation = await createRecord('aiConversations', {
        userId: req.user.id,
        title: message.slice(0, 60),
        universeSlug: result.resolvedUniverseSlug,
        projectId,
        messages: [userMsg, assistantMsg],
      });
    }
  }

  return res.json({
    response: result,
    conversationId: conversation?.id || null,
  });
}

export async function listConversations(req, res) {
  const items = await listRecords('aiConversations', { userId: req.user.id }, { sort: { updatedAt: -1 }, limit: 25 });
  res.json({ conversations: items });
}

export async function listAgentTasks(req, res) {
  const filter = req.query.agent ? { agentName: String(req.query.agent) } : {};
  const tasks = await listRecords('agentTasks', filter, { sort: { createdAt: -1 }, limit: 30 });
  res.json({ tasks });
}

export function makeDedicatedAgentHandler(agentId) {
  return async (req, res) => {
    const { query, universeSlug = '', projectId = '' } = req.body;
    const result = await orchestrateRequest({
      query: query || `Run ${AGENT_REGISTRY[agentId]?.label || agentId}`,
      universeSlug,
      userId: req.user?.id || 'guest-session',
      projectId,
      forcedAgent: agentId,
    });
    return res.json({ response: result });
  };
}
