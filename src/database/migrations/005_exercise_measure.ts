import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .alterTable('exercise')
    .addColumn('measure', 'text', column => column.notNull().defaultTo('reps'))
    .execute();
  await db.schema
    .alterTable('exercise')
    .addCheckConstraint('exercise_measure', sql`measure in ('reps', 'time')`)
    .execute();

  await db.schema.alterTable('routine_exercise').renameColumn('min_reps', 'min_target').execute();
  await db.schema.alterTable('routine_exercise').renameColumn('max_reps', 'max_target').execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.alterTable('routine_exercise').renameColumn('max_target', 'max_reps').execute();
  await db.schema.alterTable('routine_exercise').renameColumn('min_target', 'min_reps').execute();
  await db.schema.alterTable('exercise').dropColumn('measure').execute();
}
