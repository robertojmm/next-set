import { CamelCasePlugin, Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

import { requireEnv } from '@/env';

import type { Database } from './database.type';

export function createDatabase(url: string): Kysely<Database> {
  const pool = new Pool({ connectionString: url });
  pool.on('error', error => console.error(error.message));

  return new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
    plugins: [new CamelCasePlugin()],
  });
}

const shared = globalThis as typeof globalThis & { gymTrackerDatabase?: Kysely<Database> };

export function getDatabase(): Kysely<Database> {
  shared.gymTrackerDatabase ??= createDatabase(getDatabaseUrl());

  return shared.gymTrackerDatabase;
}

export function getDatabaseUrl(): string {
  return requireEnv('DATABASE_URL');
}
