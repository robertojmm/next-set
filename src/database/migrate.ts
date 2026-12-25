import { createDatabase, getDatabaseUrl } from './connection';
import { runMigrations } from './migrator';

async function main(): Promise<void> {
  const db = createDatabase(getDatabaseUrl());

  try {
    const applied = await runMigrations(db);
    console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'Nothing to migrate');
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
