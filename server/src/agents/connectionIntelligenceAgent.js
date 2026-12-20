import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runConnectionIntelligenceAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug || 'mcu');
  return runAgentEnvelope({
    agentName: 'connection_intelligence_agent',
    roleDescription:
      'Identify direct sequels, prequels, post-credit teasers, crossover bridges, shared events, and alternate-timeline branches.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const qLower = query.toLowerCase();
      const matchedEdges = ctx.relationships.filter(
        (r) =>
          qLower.includes(r.sourceLabel.toLowerCase()) ||
          qLower.includes(r.targetLabel.toLowerCase()) ||
          (r.description || '').toLowerCase().split(' ').some((w) => w.length > 5 && qLower.includes(w))
      );

      const edges = matchedEdges.length ? matchedEdges : ctx.relationships.slice(0, 8);
      const postCredit = ctx.relationships.filter((r) => r.relationType === 'post_credit_link');
      const altTimeline = ctx.relationships.filter((r) => r.relationType === 'alternate_timeline');

      return {
        summary: `Mapped ${ctx.relationships.length} verified connection edge(s) in ${ctx.universe?.name || 'the selected universe'} (${postCredit.length} post-credit anchor(s), ${altTimeline.length} alternate-timeline split(s)).`,
        findings: edges.slice(0, 8).map((r) => ({
          title: `${r.sourceLabel} → ${r.targetLabel} [${r.relationType.replaceAll('_', ' ')}]`,
          detail: `${r.description} (${r.isHypothetical ? 'HYPOTHETICAL' : `Canon: ${r.canonStatus}`})`,
          confidence: r.confidenceLevel || 'high',
        })),
        sources: collectCitations(edges),
        assumptions: edges.some((e) => e.isHypothetical)
          ? ['Includes explicitly labeled hypothetical links.']
          : ['Only verified, stored relationship edges are reported; no random links are generated.'],
        suggestedFollowUps: [
          'Open the interactive Connection Graph to filter these edges.',
          'Analyze which event has the highest downstream ripple impact.',
        ],
      };
    },
  });
}
