import { createDatabase, getDatabaseUrl } from '@/database/connection';

import { seedExercises } from './exercises.service';

async function main(): Promise<void> {
  const db = createDatabase(getDatabaseUrl());

  try {
    console.log(`Exercises in the catalog: ${await seedExercises(db)}`);
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
