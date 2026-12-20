import { createRecord, listRecords, resolveUniverse } from '../services/dataService.js';
import { generateWithLlm, getAiModeInfo } from '../services/llmProvider.js';

export async function gatherUniverseContext(universeSlugOrId) {
  let universe = null;
  if (universeSlugOrId) {
    universe = await resolveUniverse(universeSlugOrId);
  }
  const filter = universe ? { universeId: universe.id } : {};
  const [universes, movies, series, characters, events, storyArcs, relationships, continuityIssues, sources] =
    await Promise.all([
      universe ? [universe] : listRecords('universes', { visibility: 'public' }),
      listRecords('movies', filter),
      listRecords('series', filter),
      listRecords('characters', filter),
      listRecords('events', filter),
      listRecords('storyArcs', filter),
      listRecords('relationships', filter),
      listRecords('continuityIssues', filter),
      listRecords('researchSources', filter),
    ]);

  return {
    universe,
    universes,
    movies,
    series,
    characters,
    events,
    storyArcs,
    relationships,
    continuityIssues,
    sources,
  };
}

export function collectCitations(items = []) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    for (const s of item?.sources || []) {
      const key = `${s.label}|${s.url || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({
          label: s.label,
          url: s.url || '',
          sourceType: s.sourceType || 'encyclopedia',
        });
      }
    }
    if (item?.url && item?.title) {
      const key = `${item.title}|${item.url}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ label: item.title, url: item.url, sourceType: item.sourceType || 'encyclopedia' });
      }
    }
  }
  return out.slice(0, 10);
}

export async function runAgentEnvelope({
  agentName,
  roleDescription,
  query,
  userId = 'anonymous',
  universeId = '',
  projectId = '',
  contextData,
  buildFallback,
}) {
  const started = Date.now();
  const aiMode = getAiModeInfo();

  let result = null;
  let executionMode = 'demo-grounded';

  if (aiMode.mode === 'live-llm') {
    const llmResponse = await generateWithLlm({
      systemPrompt: [
        `You are the ${agentName} inside CineVerse Intelligence.`,
        roleDescription,
        'Return strict JSON with keys: summary (string), findings (array of {title, detail, confidence}), assumptions (array of strings), suggestedFollowUps (array of strings).',
        'CRITICAL: Never invent movie facts, dates, or sources that are not supported by the provided context. Label speculation clearly.',
      ].join(' '),
      userPrompt: JSON.stringify({ query, contextSummary: buildContextDigest(contextData) }),
    });
    if (llmResponse && typeof llmResponse.summary === 'string') {
      result = {
        agentUsed: agentName,
        mode: 'live-llm',
        summary: llmResponse.summary,
        findings: Array.isArray(llmResponse.findings) ? llmResponse.findings : [],
        assumptions: Array.isArray(llmResponse.assumptions) ? llmResponse.assumptions : [],
        suggestedFollowUps: Array.isArray(llmResponse.suggestedFollowUps) ? llmResponse.suggestedFollowUps : [],
        sources: collectCitations([
          ...(contextData.sources || []),
          contextData.universe,
          ...(contextData.movies || []).slice(0, 4),
        ]),
        verificationNotice: `Generated via live ${aiMode.provider} (${aiMode.model}) grounded on stored CineVerse records.`,
      };
      executionMode = 'live-llm';
    }
  }

  if (!result) {
    const fallback = await buildFallback();
    result = {
      agentUsed: agentName,
      mode: 'demo-grounded',
      verificationNotice:
        'Demo-grounded mode: no LLM_API_KEY configured on the backend. This response is synthesized strictly from verified records stored in CineVerse without contacting external AI or live web search.',
      ...fallback,
    };
  }

  const durationMs = Date.now() - started;
  await createRecord('agentTasks', {
    agentName,
    orchestratedBy: 'master_orchestrator',
    userId,
    universeId,
    projectId,
    inputQuery: query,
    executionMode,
    status: 'completed',
    outputSummary: result.summary.slice(0, 300),
    structuredOutput: result,
    durationMs,
  }).catch(() => {});

  return result;
}

function buildContextDigest(ctx) {
  return {
    universe: ctx.universe ? { name: ctx.universe.name, continuityModel: ctx.universe.continuityModel, rules: ctx.universe.continuityRules } : null,
    movies: (ctx.movies || []).map((m) => ({ title: m.title, releaseDate: m.releaseDate, inUniverseDate: m.inUniverseDate, phase: m.phase })),
    series: (ctx.series || []).map((s) => ({ title: s.title, releaseYear: s.releaseYear, inUniverseDate: s.inUniverseDate })),
    characters: (ctx.characters || []).map((c) => ({ name: c.name, alias: c.alias, status: c.status, firstAppearance: c.firstAppearance })),
    events: (ctx.events || []).map((e) => ({ title: e.title, inUniverseDate: e.inUniverseDate, impact: e.impact })),
    relationships: (ctx.relationships || []).map((r) => ({ from: r.sourceLabel, to: r.targetLabel, type: r.relationType, desc: r.description })),
    continuityIssues: (ctx.continuityIssues || []).map((i) => ({ title: i.title, severity: i.severity, status: i.status, description: i.description })),
  };
}
