import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('exercise')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('slug', 'text', column => column.notNull().unique())
    .addColumn('name', 'text', column => column.notNull())
    .addColumn('instructions', sql`text[]`, column => column.notNull().defaultTo('{}'))
    .addColumn('primary_muscles', sql`text[]`, column => column.notNull())
    .addColumn('secondary_muscles', sql`text[]`, column => column.notNull().defaultTo('{}'))
    .addColumn('equipment', 'text')
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addCheckConstraint('exercise_has_primary_muscle', sql`cardinality(primary_muscles) > 0`)
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('exercise').execute();
}
