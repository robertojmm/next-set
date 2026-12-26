import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .alterTable('exercise')
    .addColumn('name_es', 'text')
    .addColumn('instructions_es', sql`text[]`)
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .alterTable('exercise')
    .dropColumn('name_es')
    .dropColumn('instructions_es')
    .execute();
}
