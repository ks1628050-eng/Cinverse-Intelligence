import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runCharacterIntelligenceAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug);
  return runAgentEnvelope({
    agentName: 'character_intelligence_agent',
    roleDescription:
      'Analyze character profiles, appearances, relationship graphs, narrative arcs, and cross-franchise links.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const qLower = query.toLowerCase();
      const matched = ctx.characters.filter(
        (c) =>
          qLower.includes(c.name.toLowerCase()) ||
          (c.alias && qLower.includes(c.alias.toLowerCase())) ||
          qLower.includes(c.name.split(' ')[0].toLowerCase())
      );

      const targets = matched.length ? matched : ctx.characters.slice(0, 5);
      const findings = targets.map((c) => {
        const rels = ctx.relationships.filter((r) => r.sourceId === c.id || r.targetId === c.id);
        return {
          title: `${c.name}${c.alias ? ` (${c.alias})` : ''} — ${c.status}`,
          detail: `First appearance: ${c.firstAppearance}. Arc: ${(c.developmentArc || []).join(' → ') || 'N/A'}. Key links: ${rels.map((r) => `${r.relationType.replaceAll('_', ' ')} w/ ${r.sourceId === c.id ? r.targetLabel : r.sourceLabel}`).join('; ') || `${(c.appearances || []).length} recorded appearances`}.`,
          confidence: c.confidenceLevel || 'high',
        };
      });

      return {
        summary: matched.length
          ? `Profiled ${matched.length} character match(es) grounded in CineVerse records: ${matched.map((c) => c.name).join(', ')}.`
          : `Showing ${targets.length} central character profile(s) from ${ctx.universe?.name || 'indexed universes'}.`,
        findings,
        sources: collectCitations(targets),
        assumptions: matched.length ? [] : ['No specific character name matched your query; displaying top indexed characters instead.'],
        suggestedFollowUps: [
          'Who has the highest relationship centrality in this universe?',
          'How do mentor/rival dynamics connect separate movies?',
        ],
      };
    },
  });
}
