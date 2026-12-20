import {
  createRecord,
  deleteRecord,
  findByIdRecord,
  listRecords,
  updateRecord,
} from '../services/dataService.js';
import { orchestrateRequest } from '../agents/masterOrchestrator.js';

function canAccessProject(project, user) {
  if (!project || !user) return false;
  return project.ownerId === user.id || user.role === 'admin';
}

export async function listProjects(req, res) {
  const filter = req.user.role === 'admin' ? {} : { ownerId: req.user.id };
  const projects = await listRecords('creatorProjects', filter, { sort: { updatedAt: -1 } });
  const enriched = await Promise.all(
    projects.map(async (p) => {
      const [universe, movies, characters, storyArcs, issues] = await Promise.all([
        findByIdRecord('universes', p.universeId),
        listRecords('movies', { universeId: p.universeId }),
        listRecords('characters', { universeId: p.universeId }),
        listRecords('storyArcs', { universeId: p.universeId }),
        listRecords('continuityIssues', { universeId: p.universeId }),
      ]);
      return {
        ...p,
        universe,
        counts: {
          planned: (p.releasePlan || []).length,
          movies: movies.length,
          characters: characters.length,
          storyArcs: storyArcs.length,
          continuityIssues: issues.length,
        },
      };
    })
  );
  res.json({ projects: enriched });
}

export async function getProjectDetail(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(project, req.user)) return res.status(403).json({ error: 'Private creator project.' });

  const [universe, movies, series, characters, events, storyArcs, relationships, continuityIssues] =
    await Promise.all([
      findByIdRecord('universes', project.universeId),
      listRecords('movies', { universeId: project.universeId }),
      listRecords('series', { universeId: project.universeId }),
      listRecords('characters', { universeId: project.universeId }),
      listRecords('events', { universeId: project.universeId }),
      listRecords('storyArcs', { universeId: project.universeId }),
      listRecords('relationships', { universeId: project.universeId }),
      listRecords('continuityIssues', { universeId: project.universeId }),
    ]);

  return res.json({
    project,
    universe,
    movies,
    series,
    characters,
    events,
    storyArcs,
    relationships,
    continuityIssues,
  });
}

export async function createProject(req, res) {
  const { name, tagline = '', description = '', genre = 'Sci-Fi', continuityRules = [] } = req.body;
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36).slice(-4)}`;

  const universe = await createRecord('universes', {
    slug,
    name,
    shortName: name.slice(0, 18),
    studio: 'Original Creator Project',
    overview: description || tagline || `Original ${genre} cinematic universe.`,
    continuityModel: req.body.continuityModel || 'single_timeline',
    continuityRules,
    phases: req.body.phases || ['Phase 1'],
    genres: [genre],
    accentColor: '#a855f7',
    coverGradient: 'from-violet-900/60 via-slate-900 to-cyan-950/50',
    isOriginal: true,
    visibility: 'private',
    ownerId: req.user.id,
    verificationStatus: 'verified',
    canonStatus: 'original',
    confidenceLevel: 'high',
    sources: [{ label: 'Creator Studio Draft', url: '', sourceType: 'creator_note' }],
  });

  const project = await createRecord('creatorProjects', {
    ownerId: req.user.id,
    universeId: universe.id,
    name,
    tagline,
    description,
    genre,
    continuityRules,
    releasePlan: [],
    notes: '',
    visibility: 'private',
  });

  return res.status(201).json({ project, universe });
}

export async function updateProject(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(project, req.user)) return res.status(403).json({ error: 'Access denied.' });

  const updated = await updateRecord('creatorProjects', project.id, req.body);
  if (req.body.name || req.body.description || req.body.continuityRules) {
    await updateRecord('universes', project.universeId, {
      ...(req.body.name ? { name: req.body.name } : {}),
      ...(req.body.description ? { overview: req.body.description } : {}),
      ...(req.body.continuityRules ? { continuityRules: req.body.continuityRules } : {}),
    }).catch(() => {});
  }
  return res.json({ project: updated });
}

export async function deleteProject(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!canAccessProject(project, req.user)) return res.status(403).json({ error: 'Access denied.' });

  await deleteRecord('creatorProjects', project.id);
  await deleteRecord('universes', project.universeId).catch(() => {});
  return res.json({ deleted: true });
}

export async function addProjectMovie(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const existing = await listRecords('movies', { universeId: project.universeId });
  const slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const movie = await createRecord('movies', {
    universeId: project.universeId,
    slug,
    title: req.body.title,
    releaseDate: req.body.releaseDate || '',
    releaseYear: req.body.releaseYear ? Number(req.body.releaseYear) : null,
    inUniverseDate: req.body.inUniverseDate || 'Year 1',
    chronologyOrder: req.body.chronologyOrder ? Number(req.body.chronologyOrder) : existing.length + 1,
    releaseOrder: existing.length + 1,
    phase: req.body.phase || 'Phase 1',
    synopsis: req.body.synopsis || '',
    postCreditNotes: req.body.postCreditNotes || '',
    characterIds: req.body.characterIds || [],
    storyArcIds: req.body.storyArcIds || [],
    ownerId: req.user.id,
    canonStatus: 'original',
    verificationStatus: 'verified',
    confidenceLevel: 'high',
    sources: [{ label: `Creator Project: ${project.name}`, url: '', sourceType: 'creator_note' }],
  });

  // Also mirror into releasePlan for quick board view
  const plan = [
    ...(project.releasePlan || []),
    {
      title: req.body.title,
      format: 'movie',
      phase: req.body.phase || 'Phase 1',
      plannedDate: req.body.releaseDate || '',
      inUniverseDate: req.body.inUniverseDate || 'Year 1',
      status: 'outline',
      synopsis: req.body.synopsis || '',
      storyArc: req.body.storyArc || '',
      characters: [],
    },
  ];
  await updateRecord('creatorProjects', project.id, { releasePlan: plan });

  return res.status(201).json({ movie });
}

export async function addProjectCharacter(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const character = await createRecord('characters', {
    universeId: project.universeId,
    name: req.body.name,
    alias: req.body.alias || '',
    role: req.body.role || 'Original Lead',
    status: req.body.status || 'Active',
    firstAppearance: req.body.firstAppearance || '',
    biography: req.body.biography || '',
    developmentArc: req.body.developmentArc || [],
    appearances: req.body.firstAppearance ? [req.body.firstAppearance] : [],
    ownerId: req.user.id,
    canonStatus: 'original',
    verificationStatus: 'verified',
    confidenceLevel: 'high',
    avatarAccent: '#a855f7',
    sources: [{ label: `Creator Project: ${project.name}`, url: '', sourceType: 'creator_note' }],
  });
  return res.status(201).json({ character });
}

export async function addProjectStoryArc(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const arc = await createRecord('storyArcs', {
    universeId: project.universeId,
    name: req.body.name,
    eraOrPhase: req.body.eraOrPhase || 'Phase 1',
    summary: req.body.summary || '',
    themes: req.body.themes || [],
    entryTitle: req.body.entryTitle || '',
    climaxTitle: req.body.climaxTitle || '',
    ownerId: req.user.id,
    canonStatus: 'original',
    verificationStatus: 'verified',
    confidenceLevel: 'high',
    sources: [{ label: `Creator Project: ${project.name}`, url: '', sourceType: 'creator_note' }],
  });
  return res.status(201).json({ storyArc: arc });
}

export async function addProjectEvent(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const event = await createRecord('events', {
    universeId: project.universeId,
    title: req.body.title,
    inUniverseDate: req.body.inUniverseDate || 'Year 1',
    chronologyOrder: Number(req.body.chronologyOrder || 1),
    timelineBranch: req.body.timelineBranch || 'Prime Timeline',
    description: req.body.description || '',
    impact: req.body.impact || '',
    ownerId: req.user.id,
    canonStatus: 'original',
    verificationStatus: 'verified',
    confidenceLevel: 'high',
    sources: [{ label: `Creator Project: ${project.name}`, url: '', sourceType: 'creator_note' }],
  });
  return res.status(201).json({ event });
}

export async function addProjectRelationship(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const rel = await createRecord('relationships', {
    universeId: project.universeId,
    ...req.body,
    ownerId: req.user.id,
    canonStatus: 'original',
    verificationStatus: req.body.isHypothetical ? 'hypothetical' : 'verified',
    confidenceLevel: 'high',
    sources: [{ label: `Creator Project: ${project.name}`, url: '', sourceType: 'creator_note' }],
  });
  return res.status(201).json({ relationship: rel });
}

export async function runProjectContinuityCheck(req, res) {
  const project = await findByIdRecord('creatorProjects', req.params.id);
  if (!project || !canAccessProject(project, req.user)) return res.status(404).json({ error: 'Project not found.' });

  const result = await orchestrateRequest({
    query: `Audit continuity for original project ${project.name}`,
    universeSlug: project.universeId,
    userId: req.user.id,
    projectId: project.id,
    forcedAgent: 'continuity_analysis_agent',
  });
  return res.json({ report: result });
}
