import { CamelCasePlugin, Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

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
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error('DATABASE_URL is missing. Copy .env.example to .env.local');
  }

  return url;
}
