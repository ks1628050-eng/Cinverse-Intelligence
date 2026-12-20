import { runUniverseResearchAgent } from './universeResearchAgent.js';
import { runTimelineAgent } from './timelineAgent.js';
import { runCharacterIntelligenceAgent } from './characterIntelligenceAgent.js';
import { runConnectionIntelligenceAgent } from './connectionIntelligenceAgent.js';
import { runContinuityAnalysisAgent } from './continuityAnalysisAgent.js';
import { runStoryAnalysisAgent } from './storyAnalysisAgent.js';
import { runUniverseCreatorAgent } from './universeCreatorAgent.js';
import { runCineverseToolAgent } from './cineverseToolAgent.js';
import { isAiGatewayConfigured } from '../config/env.js';

export const AGENT_REGISTRY = {
  universe_research_agent: {
    label: 'Universe Research Agent',
    runner: runUniverseResearchAgent,
    description: 'Collects universe structure, phases, entries, and verification metadata.',
  },
  timeline_agent: {
    label: 'Timeline Agent',
    runner: runTimelineAgent,
    description: 'Builds chronological & release-order sequences, flashbacks, and watch paths.',
  },
  character_intelligence_agent: {
    label: 'Character Intelligence Agent',
    runner: runCharacterIntelligenceAgent,
    description: 'Profiles characters, arcs, statuses, and cross-movie connections.',
  },
  connection_intelligence_agent: {
    label: 'Connection Intelligence Agent',
    runner: runConnectionIntelligenceAgent,
    description: 'Maps sequels, prequels, post-credit teasers, crossovers, and timeline splits.',
  },
  continuity_analysis_agent: {
    label: 'Continuity Analysis Agent',
    runner: runContinuityAnalysisAgent,
    description: 'Audits dates, retcons, and character history conflicts with evidence.',
  },
  story_analysis_agent: {
    label: 'Story Analysis Agent',
    runner: runStoryAnalysisAgent,
    description: 'Reverse-engineers narrative architecture and produces creator lessons.',
  },
  universe_creator_agent: {
    label: 'Cinematic Universe Creator Agent',
    runner: runUniverseCreatorAgent,
    description: 'Designs original universe slates, rules, and crossover opportunities.',
  },
};

function detectUniverseSlug(query, explicitSlug) {
  if (explicitSlug) return explicitSlug;
  const q = query.toLowerCase();
  if (/\b(mcu|marvel|avengers|iron man|spider-man|endgame|loki|wandavision)\b/.test(q)) return 'mcu';
  if (/\b(dcu|dceu|batman|superman|wonder woman|justice league)\b/.test(q)) return 'dcu';
  if (/\b(harry potter|hogwarts|wizarding|voldemort|dumbledore|fantastic beasts)\b/.test(q)) return 'wizarding-world';
  if (/\b(star wars|skywalker|vader|luke|ahsoka|mandalorian|andor|rogue one|bby|aby)\b/.test(q)) return 'star-wars';
  if (/\b(avatar|pandora|jake sully|neytiri|quaritch|na'vi)\b/.test(q)) return 'avatar';
  return '';
}

function classifyAgent(query) {
  const q = query.toLowerCase();
  if (/(create|new universe|my universe|original universe|plan movie|release schedule|phase 1 slate|pitch)/.test(q)) {
    return 'universe_creator_agent';
  }
  if (/(continuity|conflict|contradict|mistake|plot hole|inconsisten|retcon|8 years later)/.test(q)) {
    return 'continuity_analysis_agent';
  }
  if (/(timeline|chronolog|watch order|watch before|what should i watch|before endgame|before avengers|release order|flashback|time jump|when does)/.test(q)) {
    return 'timeline_agent';
  }
  if (/(connection|connected|interconnect|crossover|post-credit|link between|how .* connect)/.test(q)) {
    return 'connection_intelligence_agent';
  }
  if (/(character|story of|arc of|biography|tony|steve|luke|vader|harry|hermione|peter|wanda|loki|jake|neytiri)/.test(q)) {
    return 'character_intelligence_agent';
  }
  if (/(reverse engineer|story structure|narrative|lesson|pattern|why does|how to structure)/.test(q)) {
    return 'story_analysis_agent';
  }
  return 'universe_research_agent';
}

export async function orchestrateRequest({ query, universeSlug = '', userId = 'anonymous', projectId = '', forcedAgent = '' }) {
  const resolvedSlug = detectUniverseSlug(query, universeSlug);

  // When Vercel AI Gateway is configured and no legacy specialist is forced, run the real AI SDK v7 ToolLoopAgent
  if (!forcedAgent && isAiGatewayConfigured()) {
    try {
      const sdkResult = await runCineverseToolAgent({
        query,
        universeSlug: resolvedSlug,
        userId,
        projectId,
      });
      if (sdkResult) return sdkResult;
    } catch (err) {
      console.warn(`[ai-sdk] ToolLoopAgent call failed (${err.message}); falling back to specialist router.`);
    }
  }

  const selectedAgent = forcedAgent && AGENT_REGISTRY[forcedAgent] ? forcedAgent : classifyAgent(query);

  const response = await AGENT_REGISTRY[selectedAgent].runner({
    query,
    universeSlug: resolvedSlug,
    userId,
    projectId,
  });

  return {
    orchestratedBy: 'master_orchestrator',
    selectedAgent,
    selectedAgentLabel: AGENT_REGISTRY[selectedAgent].label,
    resolvedUniverseSlug: resolvedSlug || 'all',
    ...response,
  };
}
