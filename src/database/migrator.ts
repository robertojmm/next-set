import type { Kysely } from 'kysely';
import { Migrator } from 'kysely/migration';

import type { Database } from './database.type';
import { MIGRATIONS } from './migrations';

export function createMigrator(db: Kysely<Database>): Migrator {
  return new Migrator({
    db,
    migrationTableName: '_migrations',
    migrationLockTableName: '_migration_lock',
    provider: { getMigrations: async () => MIGRATIONS },
  });
}

export async function runMigrations(db: Kysely<Database>): Promise<string[]> {
  const { error, results = [] } = await createMigrator(db).migrateToLatest();

  if (error) {
    const failed = results.find(result => result.status === 'Error');
    throw new Error(`Migration failed: ${failed?.migrationName ?? '(unknown)'}`, {
      cause: error,
    });
  }

  return results.map(result => result.migrationName);
}
