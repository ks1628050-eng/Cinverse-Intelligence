import { ToolLoopAgent, tool, isStepCount, Output } from 'ai';
import { z } from 'zod';
import { env, isAiGatewayConfigured } from '../config/env.js';
import { createRecord, listRecords, resolveUniverse } from '../services/dataService.js';
import { analyzeUniverseArchitecture } from '../services/analyticsService.js';

const structuredOutputSchema = z.object({
  summary: z.string().describe('Direct, grounded answer summarizing what the tools returned.'),
  agentUsed: z.string().describe('Specialist lens applied (e.g., timeline_agent, continuity_analysis_agent).'),
  findings: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
      confidence: z.enum(['high', 'medium', 'low']),
    })
  ),
  assumptions: z.array(z.string()).describe('Explicit caveats, unverified claims, or scope limits.'),
  sources: z.array(
    z.object({
      label: z.string(),
      url: z.string(),
      sourceType: z.string(),
    })
  ),
  suggestedFollowUps: z.array(z.string()),
});

export const cineverseTools = {
  listUniverses: tool({
    description: 'List public cinematic universes indexed in CineVerse with their continuity models and slugs.',
    inputSchema: z.object({}),
    execute: async () => {
      const universes = await listRecords('universes', { visibility: 'public' });
      return universes.map((u) => ({
        slug: u.slug,
        name: u.name,
        studio: u.studio,
        continuityModel: u.continuityModel,
        phases: u.phases,
        verificationStatus: u.verificationStatus,
      }));
    },
  }),

  getUniverseOverview: tool({
    description: 'Fetch movies, series, story arcs, continuity rules, and citations for a specific universe slug.',
    inputSchema: z.object({
      slug: z.string().describe('Universe slug such as mcu, dcu, wizarding-world, star-wars, or avatar.'),
    }),
    execute: async ({ slug }) => {
      const universe = await resolveUniverse(slug);
      if (!universe) return { found: false, slug };
      const [movies, series, storyArcs] = await Promise.all([
        listRecords('movies', { universeId: universe.id }),
        listRecords('series', { universeId: universe.id }),
        listRecords('storyArcs', { universeId: universe.id }),
      ]);
      return {
        found: true,
        universe: {
          name: universe.name,
          slug: universe.slug,
          continuityModel: universe.continuityModel,
          continuityRules: universe.continuityRules,
          sources: universe.sources,
        },
        movies: movies.map((m) => ({
          title: m.title,
          releaseDate: m.releaseDate,
          inUniverseDate: m.inUniverseDate,
          phase: m.phase,
          synopsis: m.synopsis,
          sources: m.sources,
        })),
        series: series.map((s) => ({
          title: s.title,
          releaseYear: s.releaseYear,
          inUniverseDate: s.inUniverseDate,
          seasons: s.seasons,
          sources: s.sources,
        })),
        storyArcs: storyArcs.map((a) => ({
          name: a.name,
          eraOrPhase: a.eraOrPhase,
          summary: a.summary,
          narrativeTechniques: a.narrativeTechniques,
        })),
      };
    },
  }),

  getUniverseTimeline: tool({
    description: 'Retrieve ordered timeline entries (chronological, release, or events) for a universe.',
    inputSchema: z.object({
      slug: z.string(),
      orderBy: z.enum(['chronological', 'release', 'event']).default('chronological'),
    }),
    execute: async ({ slug, orderBy }) => {
      const universe = await resolveUniverse(slug);
      if (!universe) return { found: false, slug };
      if (orderBy === 'event') {
        const events = await listRecords('events', { universeId: universe.id }, { sort: { chronologyOrder: 1 } });
        return {
          orderBy,
          entries: events.map((e) => ({
            title: e.title,
            inUniverseDate: e.inUniverseDate,
            branch: e.timelineBranch,
            impact: e.impact,
            sources: e.sources,
          })),
        };
      }
      const [movies, series] = await Promise.all([
        listRecords('movies', { universeId: universe.id }),
        listRecords('series', { universeId: universe.id }),
      ]);
      const field = orderBy === 'release' ? 'releaseOrder' : 'chronologyOrder';
      const sorted = [
        ...movies.map((m) => ({ ...m, kind: 'movie' })),
        ...series.map((s) => ({ ...s, kind: 'series' })),
      ].sort((a, b) => (a[field] ?? 999) - (b[field] ?? 999));

      return {
        orderBy,
        entries: sorted.map((item, idx) => ({
          order: idx + 1,
          kind: item.kind,
          title: item.title,
          releaseDate: item.releaseDate || String(item.releaseYear || ''),
          inUniverseDate: item.inUniverseDate,
          sources: item.sources,
        })),
      };
    },
  }),

  searchCharacters: tool({
    description: 'Search character profiles, development arcs, statuses, and direct relationships.',
    inputSchema: z.object({
      query: z.string().describe('Character name, alias, or keyword.'),
      slug: z.string().optional().describe('Optional universe slug filter.'),
    }),
    execute: async ({ query, slug }) => {
      const filter = {};
      if (slug) {
        const u = await resolveUniverse(slug);
        if (u) filter.universeId = u.id;
      }
      const [characters, relationships] = await Promise.all([
        listRecords('characters', filter),
        listRecords('relationships', filter),
      ]);
      const q = query.toLowerCase();
      const matched = characters.filter((c) =>
        `${c.name} ${c.alias || ''} ${c.role || ''} ${c.biography || ''}`.toLowerCase().includes(q)
      );
      return matched.slice(0, 6).map((c) => ({
        name: c.name,
        alias: c.alias,
        status: c.status,
        firstAppearance: c.firstAppearance,
        appearances: c.appearances,
        developmentArc: c.developmentArc,
        relationships: relationships
          .filter((r) => r.sourceId === c.id || r.targetId === c.id)
          .map((r) => ({
            type: r.relationType,
            other: r.sourceId === c.id ? r.targetLabel : r.sourceLabel,
            description: r.description,
          })),
        sources: c.sources,
      }));
    },
  }),

  getContinuityIssues: tool({
    description: 'Retrieve tracked continuity conflicts, evidence, severity, and triage status.',
    inputSchema: z.object({
      slug: z.string().optional(),
    }),
    execute: async ({ slug }) => {
      const filter = {};
      if (slug) {
        const u = await resolveUniverse(slug);
        if (u) filter.universeId = u.id;
      }
      const issues = await listRecords('continuityIssues', filter);
      return issues.map((i) => ({
        title: i.title,
        category: i.category,
        severity: i.severity,
        status: i.status,
        description: i.description,
        evidence: i.evidence,
        affectedTitles: i.affectedTitles,
        sources: i.sources,
      }));
    },
  }),

  analyzeUniverseStructure: tool({
    description: 'Run Reverse Engineering Lab analytics (complexity score, graph density, hub centrality, creator lessons).',
    inputSchema: z.object({
      slug: z.string(),
    }),
    execute: async ({ slug }) => {
      const analysis = await analyzeUniverseArchitecture(slug);
      if (!analysis) return { found: false, slug };
      return {
        found: true,
        universe: analysis.universe.name,
        metrics: analysis.metrics,
        topCharacterHubs: analysis.charts.characterCentrality.slice(0, 5),
        narrativeBreakdown: analysis.narrativeBreakdown,
        creatorLessons: analysis.creatorLessons,
      };
    },
  }),
};

/**
 * Reusable Vercel AI SDK v7 ToolLoopAgent wired to CineVerse database tools
 * and routed through Vercel AI Gateway using a plain "provider/model" string.
 */
export function createCineverseToolAgent() {
  return new ToolLoopAgent({
    model: env.aiGatewayModel,
    instructions: [
      'You are the CineVerse Intelligence ToolLoopAgent — a cinematic universe research, continuity analysis, and franchise architecture assistant.',
      'Always call the provided tools before answering factual questions about universes, timelines, characters, connections, or continuity issues.',
      'Never invent movie release dates, canon facts, or URLs not returned by a tool.',
      'Always separate verified facts from assumptions or speculation, and copy source objects directly from tool results.',
      'Return structured findings conforming strictly to the output schema.',
    ].join(' '),
    tools: cineverseTools,
    stopWhen: isStepCount(6),
    output: Output.object({ schema: structuredOutputSchema }),
  });
}

export async function runCineverseToolAgent({ query, universeSlug = '', userId = 'anonymous', projectId = '' }) {
  if (!isAiGatewayConfigured()) {
    return null;
  }

  const started = Date.now();
  const agent = createCineverseToolAgent();
  const contextualPrompt = universeSlug
    ? `Universe context slug: "${universeSlug}". User request: ${query}`
    : query;

  const result = await agent.generate({ prompt: contextualPrompt });
  const durationMs = Date.now() - started;
  const output = result.output;

  const toolCallsUsed = (result.steps || []).flatMap((step) =>
    (step.toolCalls || []).map((tc) => tc.toolName)
  );

  const responsePayload = {
    orchestratedBy: 'vercel_ai_sdk_tool_loop_agent',
    selectedAgent: output.agentUsed || 'cineverse_tool_loop_agent',
    selectedAgentLabel: `Vercel AI SDK ToolLoopAgent (${env.aiGatewayModel})`,
    resolvedUniverseSlug: universeSlug || 'all',
    agentUsed: output.agentUsed || 'cineverse_tool_loop_agent',
    mode: 'live-llm',
    summary: output.summary,
    findings: output.findings,
    assumptions: output.assumptions,
    sources: output.sources,
    suggestedFollowUps: output.suggestedFollowUps,
    toolCallsUsed: [...new Set(toolCallsUsed)],
    stepCount: result.steps?.length || 1,
    stoppedBy: result.stoppedBy,
    verificationNotice: `Executed via Vercel AI SDK v7 ToolLoopAgent (${env.aiGatewayModel}) over Vercel AI Gateway using ${toolCallsUsed.length} grounded tool call(s).`,
  };

  await createRecord('agentTasks', {
    agentName: 'vercel_ai_sdk_tool_loop_agent',
    orchestratedBy: 'tool_loop_agent',
    userId,
    universeId: universeSlug,
    projectId,
    inputQuery: query,
    executionMode: 'live-llm',
    status: 'completed',
    outputSummary: responsePayload.summary.slice(0, 300),
    structuredOutput: responsePayload,
    durationMs,
  }).catch(() => {});

  return responsePayload;
}
