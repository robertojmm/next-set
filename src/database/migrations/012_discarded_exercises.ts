import type { Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('discarded_exercise')
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('exercise_id', 'uuid', column =>
      column.notNull().references('exercise.id').onDelete('cascade'),
    )
    .addPrimaryKeyConstraint('discarded_exercise_pkey', ['user_id', 'exercise_id'])
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('discarded_exercise').execute();
}
