import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabaseIfEmpty } from './scripts/seed.js';

async function bootstrap() {
  const mongoConnected = await connectDatabase();
  if (mongoConnected) {
    await seedDatabaseIfEmpty();
  }
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] CineVerse Intelligence API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
