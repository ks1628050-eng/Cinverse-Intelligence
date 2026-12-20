import { analyzeUniverseArchitecture } from '../services/analyticsService.js';
import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runStoryAnalysisAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug || 'mcu');
  return runAgentEnvelope({
    agentName: 'story_analysis_agent',
    roleDescription:
      'Reverse-engineer narrative structure, story arcs, character introduction pacing, crossover orchestration, and creator takeaways without copying copyrighted dialogue/scripts.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const analysis = ctx.universe ? await analyzeUniverseArchitecture(ctx.universe.id) : null;
      return {
        summary: analysis
          ? `Narrative architecture review of ${analysis.universe.name}: ${analysis.narrativeBreakdown.standaloneToConnected}`
          : 'Reverse-engineering narrative patterns across indexed cinematic universes.',
        findings: [
          ...(analysis?.creatorLessons || []).map((l) => ({
            title: `Creator Lesson: ${l.title}`,
            detail: l.detail,
            confidence: 'high',
          })),
          ...(analysis?.narrativeBreakdown.techniques?.length
            ? [
                {
                  title: 'Identified Storytelling Techniques',
                  detail: analysis.narrativeBreakdown.techniques.join(' • '),
                  confidence: 'high',
                },
              ]
            : []),
        ],
        sources: collectCitations([ctx.universe, ...ctx.storyArcs]),
        assumptions: ['Insights derive from structural metadata and high-level arc summaries — never scripts or proprietary dialogue.'],
        suggestedFollowUps: [
          'Open the Reverse Engineering Lab for interactive charts.',
          'Apply these lessons to build Phase 1 of an original universe in Creator Studio.',
        ],
      };
    },
  });
}
