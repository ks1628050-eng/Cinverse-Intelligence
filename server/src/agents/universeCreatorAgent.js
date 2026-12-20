import { findByIdRecord } from '../services/dataService.js';
import { gatherUniverseContext, runAgentEnvelope } from './baseAgent.js';

export async function runUniverseCreatorAgent({ query, universeSlug, userId, projectId }) {
  const ctx = await gatherUniverseContext(universeSlug);
  const project = projectId ? await findByIdRecord('creatorProjects', projectId) : null;

  return runAgentEnvelope({
    agentName: 'universe_creator_agent',
    roleDescription:
      'Help filmmakers and writers develop original cinematic universes, phase roadmaps, character webs, and crossover hooks without copying copyrighted franchises.',
    query,
    userId,
    universeId: ctx.universe?.id || project?.universeId || '',
    projectId,
    contextData: ctx,
    buildFallback: async () => {
      const topic = project?.name || query.slice(0, 60);
      return {
        summary: project
          ? `Original universe blueprint advice for "${project.name}" (${project.genre}): expand Phase 1 slowly with two anchor protagonists, one shared inciting event, and a strict continuity bible before scheduling crossovers.`
          : `Starter 3-phase original universe framework inspired by your prompt ("${topic}") — designed to stay legally original and structurally airtight.`,
        findings: [
          {
            title: '1. Establish a Clear Continuity Rulebook',
            detail: project?.continuityRules?.length
              ? `Current rules: ${project.continuityRules.join(' | ')}. Add a calendar anchor (e.g., Year 0 event) to prevent future prequel drift.`
              : 'Pick a single timeline anchor (Year 0 event) and define rules for travel, technology limits, and resurrection before drafting Title #2.',
            confidence: 'high',
          },
          {
            title: '2. Phase 1 Slate (3-Entry Minimal Viable Universe)',
            detail: 'Entry 1 (Anchor Solo Film): establish tone & world stakes. Entry 2 (Contrast Perspective): introduce a rival institution or second protagonist reacting to Entry 1’s aftermath. Entry 3 (Convergence Event): merge both viewpoints under one irreversible choice.',
            confidence: 'high',
          },
          {
            title: '3. Connective Character Strategy',
            detail: 'Assign one recurring institutional or investigative character whose goals logically cross into multiple sub-genres (no forced cameos).',
            confidence: 'high',
          },
          {
            title: '4. Originality Safeguard',
            detail: 'Borrow structural grammar (phased pacing, ideological midpoint split, anchor calendar) — never plots, character silhouettes, or proprietary terminology.',
            confidence: 'high',
          },
        ],
        sources: [{ label: 'CineVerse Original Universe Framework (Structural Guidance)', url: '', sourceType: 'creator_note' }],
        assumptions: ['Generated as an original structural template — customize names, locations, and lore inside Creator Studio.'],
        suggestedFollowUps: [
          'Create this universe as a private project in Creator Studio.',
          'Run the Continuity Analysis Agent after adding two planned movies.',
        ],
      };
    },
  });
}
