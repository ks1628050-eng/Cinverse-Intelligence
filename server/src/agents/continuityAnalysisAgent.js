import { collectCitations, gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runContinuityAnalysisAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug);
  return runAgentEnvelope({
    agentName: 'continuity_analysis_agent',
    roleDescription:
      'Audit cinematic universes for conflicting dates, character history contradictions, retcons, and unexplained storyline changes with explicit evidence.',
    query,
    userId,
    universeId: ctx.universe?.id || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      // Also run live programmatic checks on stored entities!
      const autoDetected = [];
      for (const m of ctx.movies) {
        if (!m.inUniverseDate || m.inUniverseDate === 'Unknown') {
          autoDetected.push({
            title: `Missing in-universe date: ${m.title}`,
            detail: 'Movie record lacks a canonical in-universe placement, increasing chronology drift risk.',
            confidence: 'high',
          });
        }
        if (/disputed|conflict|err/i.test(m.inUniverseDate || '')) {
          autoDetected.push({
            title: `Flagged date annotation: ${m.title}`,
            detail: `Recorded in-universe date reads "${m.inUniverseDate}". Review evidence before locking canon.`,
            confidence: 'high',
          });
        }
      }
      // Check duplicate chronology order inside same universe
      const byOrder = new Map();
      for (const m of ctx.movies) {
        const key = `${m.universeId}:${m.chronologyOrder}`;
        if (m.chronologyOrder !== undefined && m.chronologyOrder !== 999) {
          if (byOrder.has(key)) {
            autoDetected.push({
              title: `Shared chronology slot #${m.chronologyOrder}`,
              detail: `"${byOrder.get(key)}" and "${m.title}" share chronologyOrder ${m.chronologyOrder}. Verify whether events overlap simultaneously.`,
              confidence: 'medium',
            });
          } else {
            byOrder.set(key, m.title);
          }
        }
      }

      const trackedFindings = ctx.continuityIssues.map((i) => ({
        title: `[${i.severity.toUpperCase()} • ${i.status.toUpperCase()}] ${i.title}`,
        detail: `${i.description} Evidence: ${(i.evidence || []).join(' ')}`,
        confidence: i.confidenceLevel || 'high',
      }));

      const allFindings = [...trackedFindings, ...autoDetected];
      return {
        summary: `Continuity audit for ${ctx.universe?.name || 'all indexed universes'} surfaced ${ctx.continuityIssues.length} tracked issue(s) and ${autoDetected.length} programmatic check finding(s).`,
        findings: allFindings.length
          ? allFindings
          : [
              {
                title: 'No conflicts detected in current records',
                detail: 'All indexed titles have distinct chronological positions and no unresolved conflict flags.',
                confidence: 'medium',
              },
            ],
        sources: collectCitations(ctx.continuityIssues),
        assumptions: ['Programmatic checks inspect only structured metadata stored in CineVerse; script-level dialogue comparisons require manual notes or user-uploaded documents.'],
        suggestedFollowUps: [
          'Mark a confirmed issue as resolved once you add a canon explanation.',
          'Add an in-universe calendar rule in Creator Studio.',
        ],
      };
    },
  });
}
