import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    create table "exercise" (
      "id" uuid primary key default gen_random_uuid(),
      "slug" text not null unique,
      "name" text not null,
      "instructions" text[] not null default '{}',
      "primary_muscles" text[] not null,
      "secondary_muscles" text[] not null default '{}',
      "equipment" text,
      "created_at" timestamptz not null default now(),
      constraint "exercise_has_primary_muscle" check (cardinality("primary_muscles") > 0)
    );
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`drop table "exercise";`.execute(db);
}
