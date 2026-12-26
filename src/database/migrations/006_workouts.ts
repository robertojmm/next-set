import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('workout')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('user_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade'),
    )
    .addColumn('routine_id', 'uuid', column => column.references('routine.id').onDelete('set null'))
    .addColumn('routine_name', 'text')
    .addColumn('day_position', 'integer')
    .addColumn('name', 'text', column => column.notNull())
    .addColumn('started_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addColumn('finished_at', 'timestamptz')
    .execute();

  await db.schema
    .createIndex('workout_user_id_started_at_idx')
    .on('workout')
    .columns(['user_id', 'started_at'])
    .execute();
  await db.schema
    .createIndex('workout_one_open')
    .on('workout')
    .column('user_id')
    .unique()
    .where(sql.ref('finished_at'), 'is', null)
    .execute();

  await db.schema
    .createTable('workout_exercise')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('workout_id', 'uuid', column =>
      column.notNull().references('workout.id').onDelete('cascade'),
    )
    .addColumn('exercise_id', 'uuid', column => column.notNull().references('exercise.id'))
    .addColumn('position', 'integer', column => column.notNull())
    .addColumn('sets', 'integer', column => column.notNull())
    .addColumn('min_target', 'integer', column => column.notNull())
    .addColumn('max_target', 'integer', column => column.notNull())
    .addColumn('rest_seconds', 'integer', column => column.notNull())
    .execute();

  await db.schema
    .createIndex('workout_exercise_workout_id_idx')
    .on('workout_exercise')
    .column('workout_id')
    .execute();
  await db.schema
    .createIndex('workout_exercise_exercise_id_idx')
    .on('workout_exercise')
    .column('exercise_id')
    .execute();

  await db.schema
    .createTable('workout_set')
    .addColumn('workout_exercise_id', 'uuid', column =>
      column.notNull().references('workout_exercise.id').onDelete('cascade'),
    )
    .addColumn('position', 'integer', column => column.notNull())
    .addColumn('weight_kg', 'numeric(6, 2)')
    .addColumn('amount', 'integer', column => column.notNull())
    .addColumn('completed_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addPrimaryKeyConstraint('workout_set_pkey', ['workout_exercise_id', 'position'])
    .addCheckConstraint('workout_set_weight', sql`weight_kg >= 0`)
    .addCheckConstraint('workout_set_amount', sql`amount > 0`)
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('workout_set').execute();
  await db.schema.dropTable('workout_exercise').execute();
  await db.schema.dropTable('workout').execute();
}
