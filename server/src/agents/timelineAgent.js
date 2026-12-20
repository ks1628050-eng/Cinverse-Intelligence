import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runTimelineAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug || 'mcu');
  return runAgentEnvelope({
    agentName: 'timeline_agent',
    roleDescription:
      'Construct release-order and in-universe chronological timelines, highlight flashbacks/time-jumps, and flag potential timeline conflicts.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const all = [
        ...ctx.movies.map((m) => ({ ...m, kind: 'Movie' })),
        ...ctx.series.map((s) => ({ ...s, kind: 'Series' })),
      ];
      const byChrono = [...all].sort((a, b) => (a.chronologyOrder ?? 999) - (b.chronologyOrder ?? 999));
      const endgameMention = /endgame/i.test(query);

      const selected = endgameMention
        ? byChrono.filter((t) => (t.chronologyOrder ?? 999) <= 7)
        : byChrono;

      const conflicts = ctx.continuityIssues.filter((i) => i.category === 'date_conflict' || i.category === 'history_conflict');

      return {
        summary: endgameMention
          ? `Recommended chronological watch path before Avengers: Endgame (${selected.length} key indexed entries): ${selected.map((i) => i.title).join(' → ')}.`
          : `Chronological sequence for ${ctx.universe?.name || 'selected universe'} spans ${selected.length} indexed title(s) and ${ctx.events.length} anchored event(s).`,
        findings: [
          ...selected.slice(0, 8).map((item, idx) => ({
            title: `#${idx + 1} ${item.title} (${item.kind})`,
            detail: `In-universe: ${item.inUniverseDate} • Released: ${item.releaseDate || item.releaseYear || 'TBD'}${item.tags?.includes('time-jump') ? ' • Contains major time jump.' : ''}${item.tags?.includes('period-piece') ? ' • Period/flashback entry.' : ''}`,
            confidence: item.confidenceLevel || 'high',
          })),
          ...(conflicts.length
            ? [
                {
                  title: 'Detected Timeline Warnings',
                  detail: conflicts.map((c) => `${c.title} (${c.status}): ${c.description}`).join(' '),
                  confidence: 'high',
                },
              ]
            : []),
        ],
        sources: collectCitations([...selected.slice(0, 5), ...conflicts]),
        assumptions: ['Watch order focuses on titles stored in CineVerse’s verified starter catalog.'],
        suggestedFollowUps: [
          'Compare release order vs chronological order complexity.',
          'Show which events trigger alternate timelines.',
        ],
      };
    },
  });
}
