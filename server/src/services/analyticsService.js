import { listRecords, resolveUniverse } from './dataService.js';

export async function analyzeUniverseArchitecture(idOrSlug) {
  const universe = await resolveUniverse(idOrSlug);
  if (!universe) return null;

  const [movies, series, characters, events, storyArcs, relationships, issues] = await Promise.all([
    listRecords('movies', { universeId: universe.id }),
    listRecords('series', { universeId: universe.id }),
    listRecords('characters', { universeId: universe.id }),
    listRecords('events', { universeId: universe.id }),
    listRecords('storyArcs', { universeId: universe.id }),
    listRecords('relationships', { universeId: universe.id }),
    listRecords('continuityIssues', { universeId: universe.id }),
  ]);

  const totalTitles = movies.length + series.length;
  const totalNodes = totalTitles + characters.length + events.length;

  // Relationship breakdown
  const relationCounts = {};
  for (const r of relationships) {
    relationCounts[r.relationType] = (relationCounts[r.relationType] || 0) + 1;
  }

  // Character hub centrality (appearances + relationships)
  const characterCentrality = characters
    .map((c) => {
      const appearanceScore = (c.appearances || []).length;
      const edgeScore = relationships.filter(
        (r) => r.sourceId === c.id || r.targetId === c.id
      ).length;
      return {
        id: c.id,
        name: c.name,
        alias: c.alias,
        appearances: appearanceScore,
        connections: edgeScore,
        hubScore: appearanceScore * 2 + edgeScore * 3,
      };
    })
    .sort((a, b) => b.hubScore - a.hubScore);

  // Release vs chronology displacement (complexity indicator)
  const displacement = movies
    .map((m) => ({
      title: m.title,
      releaseOrder: m.releaseOrder ?? 0,
      chronologyOrder: m.chronologyOrder ?? 0,
      gap: Math.abs((m.releaseOrder ?? 0) - (m.chronologyOrder ?? 0)),
      year: m.releaseYear,
    }))
    .sort((a, b) => a.releaseOrder - b.releaseOrder);

  const phaseCounts = {};
  for (const item of [...movies, ...series]) {
    const key = item.phase || 'Unassigned';
    phaseCounts[key] = (phaseCounts[key] || 0) + 1;
  }

  const timelineComplexityScore = Math.min(
    100,
    Math.round(
      Math.min(40, (displacement.reduce((s, d) => s + d.gap, 0) / Math.max(1, movies.length)) * 5) +
        (universe.continuityModel === 'multiverse' ? 32 : universe.continuityModel === 'branched_eras' ? 24 : universe.continuityModel === 'layered_canon' ? 22 : 10) +
        Math.min(20, issues.length * 6)
    )
  );

  const density = totalNodes > 1
    ? Number(((2 * relationships.length) / (totalNodes * (totalNodes - 1))).toFixed(3))
    : 0;

  const creatorLessons = buildCreatorLessons(universe, {
    movies,
    series,
    characters,
    relationships,
    characterCentrality,
    storyArcs,
    issues,
  });

  return {
    universe: {
      id: universe.id,
      slug: universe.slug,
      name: universe.name,
      shortName: universe.shortName,
      continuityModel: universe.continuityModel,
      continuityRules: universe.continuityRules,
    },
    metrics: {
      movies: movies.length,
      series: series.length,
      characters: characters.length,
      events: events.length,
      storyArcs: storyArcs.length,
      relationships: relationships.length,
      continuityIssues: issues.length,
      graphDensity: density,
      timelineComplexityScore,
    },
    charts: {
      relationDistribution: Object.entries(relationCounts).map(([type, count]) => ({
        type: type.replaceAll('_', ' '),
        count,
      })),
      phaseDistribution: Object.entries(phaseCounts).map(([phase, count]) => ({
        phase,
        count,
      })),
      characterCentrality: characterCentrality.slice(0, 8),
      timelineDisplacement: displacement,
    },
    narrativeBreakdown: {
      standaloneToConnected:
        movies.length >= 3
          ? `${universe.shortName || universe.name} anchors ${storyArcs.length} major arc(s) across ${totalTitles} titles, using recurring connective figures such as ${characterCentrality[0]?.name || 'central leads'} and explicit bridge relationships.`
          : `Smaller dataset (${totalTitles} titles) — relies primarily on linear sequel continuity and biome/world expansion.`,
      continuityHealth:
        issues.length === 0
          ? 'No documented continuity conflicts in stored records.'
          : `${issues.length} tracked issue(s) (${issues.filter((i) => i.status === 'confirmed').length} confirmed, ${issues.filter((i) => i.status === 'disputed').length} disputed, ${issues.filter((i) => i.status === 'resolved').length} resolved).`,
      techniques: [...new Set(storyArcs.flatMap((a) => a.narrativeTechniques || []))],
    },
    creatorLessons,
    sources: universe.sources || [],
  };
}

function buildCreatorLessons(universe, ctx) {
  const topHub = ctx.characterCentrality[0]?.name || 'a connective character';
  const base = [
    {
      title: 'Anchor Standalone Stories With Shared Stakes',
      detail: `Instead of relying purely on cameos, tie solo installments to a recurring consequence or artifact — as ${universe.shortName || universe.name} does across ${ctx.storyArcs.length} arc(s).`,
    },
    {
      title: `Use a Connective Hub Character (like ${topHub})`,
      detail: 'One viewpoint or institutional character bridging distinct sub-genres lets audiences orient immediately without exposition dumps.',
    },
    {
      title: 'Pick Your Continuity Model Early',
      detail: `${universe.shortName || universe.name} operates on "${universe.continuityModel.replaceAll('_', ' ')}". Document your canon rules before greenlighting phase 2 or prequels.`,
    },
  ];
  if (ctx.issues.length > 0) {
    base.push({
      title: 'Freeze Calendar Anchors Early',
      detail: 'Track in-universe dates (like BBY/ABY or explicit years) in a single source of truth to avoid title-card or age contradictions across films.',
    });
  }
  return base;
}

export async function buildUniverseGraph(idOrSlug, { includeHypothetical = true, nodeTypes = null, relationTypes = null } = {}) {
  const universe = await resolveUniverse(idOrSlug);
  if (!universe) return null;

  const [movies, series, characters, events, relationships] = await Promise.all([
    listRecords('movies', { universeId: universe.id }),
    listRecords('series', { universeId: universe.id }),
    listRecords('characters', { universeId: universe.id }),
    listRecords('events', { universeId: universe.id }),
    listRecords('relationships', { universeId: universe.id }),
  ]);

  const rawNodes = [
    ...movies.map((m) => ({
      id: m.id,
      type: 'movie',
      label: m.title,
      subtitle: `${m.releaseYear || 'TBD'} • ${m.phase || 'Film'}`,
      meta: m,
    })),
    ...series.map((s) => ({
      id: s.id,
      type: 'series',
      label: s.title,
      subtitle: `${s.releaseYear || 'TBD'} • Series`,
      meta: s,
    })),
    ...characters.map((c) => ({
      id: c.id,
      type: 'character',
      label: c.alias ? `${c.name} (${c.alias})` : c.name,
      subtitle: c.role || 'Character',
      meta: c,
    })),
    ...events.map((e) => ({
      id: e.id,
      type: 'event',
      label: e.title,
      subtitle: e.inUniverseDate || 'Event',
      meta: e,
    })),
  ];

  const allowedNodeTypes = nodeTypes?.length ? new Set(nodeTypes) : null;
  const filteredNodes = allowedNodeTypes ? rawNodes.filter((n) => allowedNodeTypes.has(n.type)) : rawNodes;
  const nodeIdSet = new Set(filteredNodes.map((n) => n.id));

  const allowedRelTypes = relationTypes?.length ? new Set(relationTypes) : null;
  const filteredEdges = relationships
    .filter((r) => (includeHypothetical ? true : !r.isHypothetical))
    .filter((r) => nodeIdSet.has(r.sourceId) && nodeIdSet.has(r.targetId))
    .filter((r) => (allowedRelTypes ? allowedRelTypes.has(r.relationType) : true))
    .map((r) => ({
      id: r.id,
      source: r.sourceId,
      target: r.targetId,
      relationType: r.relationType,
      label: r.relationType.replaceAll('_', ' '),
      description: r.description,
      isHypothetical: Boolean(r.isHypothetical),
      canonStatus: r.canonStatus,
      verificationStatus: r.verificationStatus,
      sources: r.sources || [],
    }));

  // Deterministic layered grid layout grouped by entity type
  const columns = { movie: 0, series: 1, event: 2, character: 3 };
  const colCounters = { 0: 0, 1: 0, 2: 0, 3: 0 };
  const positionedNodes = filteredNodes.map((n) => {
    const col = columns[n.type] ?? 0;
    const row = colCounters[col]++;
    return {
      ...n,
      position: {
        x: col * 310 + 40,
        y: row * 125 + 40,
      },
    };
  });

  return {
    universe: {
      id: universe.id,
      slug: universe.slug,
      name: universe.name,
      shortName: universe.shortName,
    },
    nodes: positionedNodes,
    edges: filteredEdges,
  };
}
