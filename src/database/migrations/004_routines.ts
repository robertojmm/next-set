import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('routine')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('name', 'text', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema.createIndex('routine_user_id_idx').on('routine').column('user_id').execute();

  await db.schema
    .createTable('routine_day')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('routine_id', 'uuid', column =>
      column.notNull().references('routine.id').onDelete('cascade'),
    )
    .addColumn('position', 'integer', column => column.notNull())
    .addColumn('name', 'text', column => column.notNull())
    .addUniqueConstraint('routine_day_position', ['routine_id', 'position'])
    .execute();

  await db.schema
    .createTable('routine_exercise')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('routine_day_id', 'uuid', column =>
      column.notNull().references('routine_day.id').onDelete('cascade'),
    )
    .addColumn('exercise_id', 'uuid', column => column.notNull().references('exercise.id'))
    .addColumn('position', 'integer', column => column.notNull())
    .addColumn('sets', 'integer', column => column.notNull())
    .addColumn('min_reps', 'integer', column => column.notNull())
    .addColumn('max_reps', 'integer', column => column.notNull())
    .addColumn('rest_seconds', 'integer', column => column.notNull())
    .addUniqueConstraint('routine_exercise_position', ['routine_day_id', 'position'])
    .addCheckConstraint('routine_exercise_sets', sql`sets > 0`)
    .addCheckConstraint('routine_exercise_reps', sql`min_reps > 0 and max_reps >= min_reps`)
    .addCheckConstraint('routine_exercise_rest', sql`rest_seconds >= 0`)
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('routine_exercise').execute();
  await db.schema.dropTable('routine_day').execute();
  await db.schema.dropTable('routine').execute();
}
