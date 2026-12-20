import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runUniverseResearchAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug);
  return runAgentEnvelope({
    agentName: 'universe_research_agent',
    roleDescription:
      'Collect and organize cinematic universe metadata, phases, key entries, and verified sources while distinguishing verified facts from partial/unverified entries.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const target = ctx.universe;
      if (!target) {
        return {
          summary: `CineVerse currently indexes ${ctx.universes.length} public universes, ${ctx.movies.length} movies, ${ctx.series.length} series, ${ctx.characters.length} characters, and ${ctx.events.length} major events.`,
          findings: ctx.universes.map((u) => ({
            title: `${u.name} (${u.shortName || u.slug})`,
            detail: `${u.overview} Continuity model: ${u.continuityModel.replaceAll('_', ' ')}.`,
            confidence: u.confidenceLevel,
          })),
          sources: collectCitations(ctx.sources),
          assumptions: ['Only records currently stored in the CineVerse database are summarized; no live web fetch was performed.'],
          suggestedFollowUps: [
            'Explain how the MCU is interconnected.',
            'Compare Star Wars BBY/ABY chronology with MCU phases.',
            'List confirmed continuity issues across indexed universes.',
          ],
        };
      }

      return {
        summary: `${target.name} uses a "${target.continuityModel.replaceAll('_', ' ')}" continuity structure spanning ${ctx.movies.length} indexed movie(s), ${ctx.series.length} series, ${ctx.characters.length} core character(s), and ${ctx.events.length} pivotal event(s).`,
        findings: [
          {
            title: 'Continuity Rules',
            detail: (target.continuityRules || []).join(' ') || 'No explicit rules recorded.',
            confidence: target.confidenceLevel,
          },
          {
            title: 'Indexed Phases / Eras',
            detail: (target.phases || []).join(' → ') || 'Unphased structure.',
            confidence: 'high',
          },
          {
            title: 'Key Story Arcs',
            detail: ctx.storyArcs.map((a) => `${a.name} (${a.eraOrPhase}): ${a.summary}`).join(' | ') || 'None indexed yet.',
            confidence: 'high',
          },
          {
            title: 'Verification Status',
            detail: `${ctx.movies.filter((m) => m.verificationStatus === 'verified').length}/${ctx.movies.length} movies fully verified; ${ctx.movies.filter((m) => m.verificationStatus !== 'verified').length} flagged partial/unverified.`,
            confidence: 'high',
          },
        ],
        sources: collectCitations([target, ...ctx.sources, ...ctx.movies.slice(0, 3)]),
        assumptions: ['Represents a curated verified starter subset rather than the complete historical catalog of every spin-off.'],
        suggestedFollowUps: [
          `Show the chronological timeline for ${target.shortName || target.name}.`,
          `Which characters act as hubs in ${target.shortName || target.name}?`,
          `Run a continuity check on ${target.shortName || target.name}.`,
        ],
      };
    },
  });
}
