import { connectDatabase } from '../config/db.js';
import { buildSeedData } from '../data/seedData.js';
import {
  User,
  Universe,
  Movie,
  Series,
  Character,
  Event,
  StoryArc,
  Relationship,
  Timeline,
  ResearchSource,
  ContinuityIssue,
  CreatorProject,
} from '../models/index.js';

const MODEL_MAP = [
  ['users', User],
  ['universes', Universe],
  ['movies', Movie],
  ['series', Series],
  ['characters', Character],
  ['events', Event],
  ['storyArcs', StoryArc],
  ['relationships', Relationship],
  ['timelines', Timeline],
  ['researchSources', ResearchSource],
  ['continuityIssues', ContinuityIssue],
  ['creatorProjects', CreatorProject],
];

export async function seedDatabaseIfEmpty({ force = false } = {}) {
  const count = await Universe.countDocuments();
  if (count > 0 && !force) {
    console.log(`[seed] MongoDB already contains ${count} universe(s); skipping seed.`);
    return;
  }

  const data = buildSeedData();
  for (const [key, Model] of MODEL_MAP) {
    const items = data[key] || [];
    if (!items.length) continue;
    for (const item of items) {
      await Model.updateOne({ _id: item._id }, { $setOnInsert: item }, { upsert: true });
    }
  }
  console.log('[seed] Verified starter dataset seeded into MongoDB.');
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  connectDatabase()
    .then(async (connected) => {
      if (!connected) {
        console.error('[seed] MongoDB is not reachable. Start MongoDB or update MONGODB_URI.');
        process.exit(1);
      }
      await seedDatabaseIfEmpty({ force: true });
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
