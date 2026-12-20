import {
  createRecord,
  listRecords,
  resolveUniverse,
  updateRecord,
  deleteRecord,
} from '../services/dataService.js';
import { buildUniverseGraph } from '../services/analyticsService.js';

export async function listUniverses(req, res) {
  const { q = '', includeOriginal = 'false' } = req.query;
  const all = await listRecords('universes');
  const visible = all.filter((u) => {
    if (u.visibility === 'private') {
      return req.user && (u.ownerId === req.user.id || req.user.role === 'admin');
    }
    if (includeOriginal !== 'true' && u.isOriginal && u.visibility === 'private') return false;
    return true;
  });

  const filtered = q
    ? visible.filter(
        (u) =>
          u.name.toLowerCase().includes(String(q).toLowerCase()) ||
          u.overview.toLowerCase().includes(String(q).toLowerCase()) ||
          (u.genres || []).some((g) => g.toLowerCase().includes(String(q).toLowerCase()))
      )
    : visible;

  const enriched = await Promise.all(
    filtered.map(async (u) => {
      const [movies, series, characters, events, issues] = await Promise.all([
        listRecords('movies', { universeId: u.id }),
        listRecords('series', { universeId: u.id }),
        listRecords('characters', { universeId: u.id }),
        listRecords('events', { universeId: u.id }),
        listRecords('continuityIssues', { universeId: u.id }),
      ]);
      return {
        ...u,
        counts: {
          movies: movies.length,
          series: series.length,
          characters: characters.length,
          events: events.length,
          continuityIssues: issues.length,
        },
      };
    })
  );

  res.json({ universes: enriched });
}

export async function getUniverseOverview(req, res) {
  const universe = await resolveUniverse(req.params.idOrSlug);
  if (!universe) return res.status(404).json({ error: 'Universe not found.' });
  if (universe.visibility === 'private' && (!req.user || (universe.ownerId !== req.user.id && req.user.role !== 'admin'))) {
    return res.status(403).json({ error: 'This universe is private.' });
  }

  const [movies, series, characters, events, storyArcs, relationships, timelines, continuityIssues, sources] =
    await Promise.all([
      listRecords('movies', { universeId: universe.id }, { sort: { releaseOrder: 1 } }),
      listRecords('series', { universeId: universe.id }, { sort: { releaseOrder: 1 } }),
      listRecords('characters', { universeId: universe.id }),
      listRecords('events', { universeId: universe.id }, { sort: { chronologyOrder: 1 } }),
      listRecords('storyArcs', { universeId: universe.id }),
      listRecords('relationships', { universeId: universe.id }),
      listRecords('timelines', { universeId: universe.id }),
      listRecords('continuityIssues', { universeId: universe.id }),
      listRecords('researchSources', { universeId: universe.id }),
    ]);

  if (req.user) {
    const recent = [universe.slug, ...(req.user.recentlyExploredSlugs || []).filter((s) => s !== universe.slug)].slice(0, 6);
    await updateRecord('users', req.user.id, { recentlyExploredSlugs: recent }).catch(() => {});
  }

  return res.json({
    universe,
    movies,
    series,
    characters,
    events,
    storyArcs,
    relationships,
    timelines,
    continuityIssues,
    sources,
  });
}

export async function getUniverseGraph(req, res) {
  const universe = await resolveUniverse(req.params.idOrSlug);
  if (!universe) return res.status(404).json({ error: 'Universe not found.' });
  const includeHypothetical = req.query.includeHypothetical !== 'false';
  const nodeTypes = req.query.nodeTypes ? String(req.query.nodeTypes).split(',').filter(Boolean) : null;
  const relationTypes = req.query.relationTypes ? String(req.query.relationTypes).split(',').filter(Boolean) : null;
  const graph = await buildUniverseGraph(universe.id, { includeHypothetical, nodeTypes, relationTypes });
  return res.json(graph);
}

export async function createUniverse(req, res) {
  const slugBase = req.body.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = req.body.slug || `${slugBase}-${Date.now().toString(36).slice(-4)}`;
  const created = await createRecord('universes', {
    ...req.body,
    slug,
    ownerId: req.user.id,
    isOriginal: req.body.isOriginal ?? true,
    visibility: req.body.visibility || 'private',
    canonStatus: req.body.isOriginal === false ? 'canon' : 'original',
    verificationStatus: req.body.isOriginal === false ? 'partial' : 'verified',
    sources: req.body.sources || [{ label: 'User Created Entry', url: '', sourceType: 'creator_note' }],
  });
  res.status(201).json({ universe: created });
}

export async function updateUniverse(req, res) {
  const universe = await resolveUniverse(req.params.idOrSlug);
  if (!universe) return res.status(404).json({ error: 'Universe not found.' });
  if (universe.ownerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You cannot edit this universe.' });
  }
  const updated = await updateRecord('universes', universe.id, req.body);
  return res.json({ universe: updated });
}

export async function deleteUniverse(req, res) {
  const universe = await resolveUniverse(req.params.idOrSlug);
  if (!universe) return res.status(404).json({ error: 'Universe not found.' });
  if (universe.ownerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You cannot delete this universe.' });
  }
  await deleteRecord('universes', universe.id);
  return res.json({ deleted: true, id: universe.id });
}
