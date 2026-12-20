import { Router } from 'express';
import { z } from 'zod';
import {
  getAgentsInfo,
  chatWithAssistant,
  listConversations,
  listAgentTasks,
  makeDedicatedAgentHandler,
  runSdkAgentEndpoint,
} from '../controllers/aiController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().min(2).max(2000),
  universeSlug: z.string().optional(),
  projectId: z.string().optional(),
  conversationId: z.string().optional(),
  forcedAgent: z.string().optional(),
});

router.get('/ai/agents', asyncHandler(getAgentsInfo));
router.post('/ai/chat', optionalAuth, validateBody(chatSchema), asyncHandler(chatWithAssistant));
router.get('/ai/conversations', requireAuth, asyncHandler(listConversations));

router.get('/agents/tasks', optionalAuth, asyncHandler(listAgentTasks));
router.post('/agents/sdk-agent', optionalAuth, asyncHandler(runSdkAgentEndpoint));
router.post('/agents/research', optionalAuth, asyncHandler(makeDedicatedAgentHandler('universe_research_agent')));
router.post('/agents/timeline', optionalAuth, asyncHandler(makeDedicatedAgentHandler('timeline_agent')));
router.post('/agents/character', optionalAuth, asyncHandler(makeDedicatedAgentHandler('character_intelligence_agent')));
router.post('/agents/connections', optionalAuth, asyncHandler(makeDedicatedAgentHandler('connection_intelligence_agent')));
router.post('/agents/continuity', optionalAuth, asyncHandler(makeDedicatedAgentHandler('continuity_analysis_agent')));
router.post('/agents/story', optionalAuth, asyncHandler(makeDedicatedAgentHandler('story_analysis_agent')));
router.post('/agents/creator', optionalAuth, asyncHandler(makeDedicatedAgentHandler('universe_creator_agent')));

export default router;
