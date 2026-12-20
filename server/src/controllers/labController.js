import { analyzeUniverseArchitecture } from '../services/analyticsService.js';
import { getStorageStatus } from '../config/db.js';
import { getAiModeInfo } from '../services/llmProvider.js';
import { listRecords } from '../services/dataService.js';

export async function getDashboardSummary(req, res) {
  const [universes, movies, series, characters, events, relationships, issues, tasks] = await Promise.all([
    listRecords('universes'),
    listRecords('movies'),
    listRecords('series'),
    listRecords('characters'),
    listRecords('events'),
    listRecords('relationships'),
    listRecords('continuityIssues'),
    listRecords('agentTasks', {}, { sort: { createdAt: -1 }, limit: 6 }),
  ]);

  const publicUniverses = universes.filter((u) => u.visibility === 'public');
  const recentSlugs = req.user?.recentlyExploredSlugs || ['mcu', 'star-wars', 'avatar'];
  const recentlyExplored = recentSlugs
    .map((slug) => publicUniverses.find((u) => u.slug === slug))
    .filter(Boolean);

  const universeCounts = publicUniverses.map((u) => ({
    name: u.shortName || u.name,
    slug: u.slug,
    movies: movies.filter((m) => m.universeId === u.id).length,
    series: series.filter((s) => s.universeId === u.id).length,
    characters: characters.filter((c) => c.universeId === u.id).length,
    connections: relationships.filter((r) => r.universeId === u.id).length,
  }));

  res.json({
    stats: {
      universes: publicUniverses.length,
      movies: movies.length,
      series: series.length,
      characters: characters.length,
      events: events.length,
      relationships: relationships.length,
      continuityIssues: issues.length,
    },
    featuredUniverses: publicUniverses.slice(0, 5),
    recentlyExplored,
    universeCounts,
    trendingTopics: [
      { label: 'MCU Infinity Saga Watch Order', query: 'What should I watch before Avengers: Endgame?', universeSlug: 'mcu' },
      { label: 'Homecoming "8 Years Later" Audit', query: 'Identify continuity conflicts in the MCU timeline.', universeSlug: 'mcu' },
      { label: 'Star Wars BBY/ABY Architecture', query: 'How does Star Wars organize its timeline and connect Andor to Episode IV?', universeSlug: 'star-wars' },
      { label: 'DCEU vs DCU Chapter One', query: 'Explain the continuity boundary between DCEU and DCU.', universeSlug: 'dcu' },
      { label: 'Original Universe Blueprint', query: 'Help me create a new original sci-fi cinematic universe.', universeSlug: '' },
    ],
    recentAgentTasks: tasks,
    systemStatus: {
      storage: getStorageStatus(),
      ai: getAiModeInfo(),
    },
  });
}

export async function getLabAnalysis(req, res) {
  const analysis = await analyzeUniverseArchitecture(req.params.idOrSlug);
  if (!analysis) return res.status(404).json({ error: 'Universe not found.' });
  return res.json(analysis);
}
