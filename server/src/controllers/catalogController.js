import {
  createRecord,
  deleteRecord,
  findByIdRecord,
  listRecords,
  resolveUniverse,
  updateRecord,
} from '../services/dataService.js';

function makeListHandler(collection, sortDefault = null) {
  return async (req, res) => {
    const filter = {};
    if (req.query.universe) {
      const u = await resolveUniverse(req.query.universe);
      if (!u) return res.json({ items: [] });
      filter.universeId = u.id;
    } else if (req.query.universeId) {
      filter.universeId = String(req.query.universeId);
    }
    let items = await listRecords(collection, filter, { sort: sortDefault });
    if (req.query.q) {
      const q = String(req.query.q).toLowerCase();
      items = items.filter((item) =>
        `${item.title || ''} ${item.name || ''} ${item.alias || ''} ${item.synopsis || ''} ${item.biography || ''}`
          .toLowerCase()
          .includes(q)
      );
    }
    return res.json({ items });
  };
}

export const listMovies = makeListHandler('movies', { releaseOrder: 1 });
export const listSeries = makeListHandler('series', { releaseOrder: 1 });
export const listCharacters = makeListHandler('characters');
export const listEvents = makeListHandler('events', { chronologyOrder: 1 });
export const listStoryArcs = makeListHandler('storyArcs');
export const listRelationships = makeListHandler('relationships');
export const listSources = makeListHandler('researchSources');
export const listContinuityIssues = makeListHandler('continuityIssues');

export async function getCharacterDetail(req, res) {
  const character = await findByIdRecord('characters', req.params.id);
  if (!character) return res.status(404).json({ error: 'Character not found.' });
  const [universe, movies, series, events, relationships] = await Promise.all([
    findByIdRecord('universes', character.universeId),
    listRecords('movies', { universeId: character.universeId }),
    listRecords('series', { universeId: character.universeId }),
    listRecords('events', { universeId: character.universeId }),
    listRecords('relationships', { universeId: character.universeId }),
  ]);

  const charRels = relationships.filter(
    (r) => r.sourceId === character.id || r.targetId === character.id
  );
  const relatedTitles = [...movies, ...series].filter(
    (t) => (t.characterIds || []).includes(character.id) || (character.appearances || []).includes(t.title)
  );
  const relatedEvents = events.filter((e) => (e.characterIds || []).includes(character.id));

  return res.json({
    character,
    universe,
    relatedTitles,
    relatedEvents,
    relationships: charRels,
  });
}

export async function getTimelines(req, res) {
  const { universe: universeParam, type = 'chronological', characterId = '', arc = '', q = '' } = req.query;
  const universe = universeParam ? await resolveUniverse(universeParam) : await resolveUniverse('mcu');
  if (!universe) return res.json({ universe: null, entries: [], availableArcs: [], availableCharacters: [] });

  const [movies, series, events, characters, storyArcs, relationships] = await Promise.all([
    listRecords('movies', { universeId: universe.id }),
    listRecords('series', { universeId: universe.id }),
    listRecords('events', { universeId: universe.id }),
    listRecords('characters', { universeId: universe.id }),
    listRecords('storyArcs', { universeId: universe.id }),
    listRecords('relationships', { universeId: universe.id }),
  ]);

  const charMap = new Map(characters.map((c) => [c.id, c.name]));
  const arcMap = new Map(storyArcs.map((a) => [a.id, a.name]));

  let entries = [];
  if (type === 'event') {
    entries = [...events]
      .sort((a, b) => (a.chronologyOrder ?? 999) - (b.chronologyOrder ?? 999))
      .map((e, i) => ({
        id: e.id,
        itemType: 'event',
        order: i + 1,
        title: e.title,
        releaseDate: '',
        inUniverseDate: e.inUniverseDate,
        branch: e.timelineBranch || 'Prime Timeline',
        summary: e.description,
        impact: e.impact,
        sourceTitleName: e.sourceTitleName,
        characters: (e.characterIds || []).map((id) => charMap.get(id)).filter(Boolean),
        characterIds: e.characterIds || [],
        storyArc: arcMap.get(e.storyArcId) || '',
        isFlashback: Boolean(e.isFlashback),
        sources: e.sources || [],
        verificationStatus: e.verificationStatus,
      }));
  } else {
    const combined = [
      ...movies.map((m) => ({ ...m, itemType: 'movie' })),
      ...series.map((s) => ({ ...s, itemType: 'series' })),
    ];
    const sorted =
      type === 'release'
        ? combined.sort((a, b) => (a.releaseOrder ?? 999) - (b.releaseOrder ?? 999))
        : combined.sort((a, b) => (a.chronologyOrder ?? 999) - (b.chronologyOrder ?? 999));

    entries = sorted.map((item, i) => ({
      id: item.id,
      itemType: item.itemType,
      order: i + 1,
      title: item.title,
      releaseDate: item.releaseDate || String(item.releaseYear || ''),
      releaseYear: item.releaseYear,
      inUniverseDate: item.inUniverseDate || 'Unknown',
      phase: item.phase || '',
      branch: item.tags?.includes('multiverse') ? 'Multiverse Branch' : 'Prime Timeline',
      summary: item.synopsis || '',
      characters: (item.characterIds || []).map((id) => charMap.get(id)).filter(Boolean),
      characterIds: item.characterIds || [],
      connectedStories: relationships
        .filter((r) => r.sourceId === item.id || r.targetId === item.id)
        .map((r) => (r.sourceId === item.id ? r.targetLabel : r.sourceLabel)),
      storyArc: (item.storyArcIds || []).map((aid) => arcMap.get(aid)).filter(Boolean).join(', '),
      isFlashback: Boolean(item.tags?.includes('period-piece') || item.tags?.includes('prequel')),
      sources: item.sources || [],
      verificationStatus: item.verificationStatus,
      canonStatus: item.canonStatus,
    }));
  }

  if (characterId) {
    entries = entries.filter((e) => (e.characterIds || []).includes(characterId));
  }
  if (arc) {
    entries = entries.filter((e) => e.storyArc.toLowerCase().includes(String(arc).toLowerCase()));
  }
  if (q) {
    const ql = String(q).toLowerCase();
    entries = entries.filter((e) =>
      `${e.title} ${e.summary} ${e.inUniverseDate} ${e.characters.join(' ')}`.toLowerCase().includes(ql)
    );
  }

  return res.json({
    universe,
    timelineType: type,
    entries,
    availableCharacters: characters.map((c) => ({ id: c.id, name: c.name })),
    availableArcs: storyArcs.map((a) => ({ id: a.id, name: a.name })),
  });
}

export async function updateContinuityIssueStatus(req, res) {
  const { status, resolutionNote } = req.body;
  const issue = await findByIdRecord('continuityIssues', req.params.id);
  if (!issue) return res.status(404).json({ error: 'Continuity issue not found.' });
  const updated = await updateRecord('continuityIssues', issue.id, {
    status,
    ...(typeof resolutionNote === 'string' ? { resolutionNote } : {}),
  });
  return res.json({ issue: updated });
}

export async function createSource(req, res) {
  const created = await createRecord('researchSources', {
    ...req.body,
    addedBy: req.user?.id || 'user',
  });
  return res.status(201).json({ source: created });
}

export async function createRelationship(req, res) {
  const created = await createRecord('relationships', {
    ...req.body,
    ownerId: req.user?.id || null,
  });
  return res.status(201).json({ relationship: created });
}

export async function deleteRelationship(req, res) {
  const removed = await deleteRecord('relationships', req.params.id);
  if (!removed) return res.status(404).json({ error: 'Relationship not found.' });
  return res.json({ deleted: true });
}
