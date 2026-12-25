import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`alter table "exercise" add column "images" text[] not null default '{}';`.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`alter table "exercise" drop column "images";`.execute(db);
}
