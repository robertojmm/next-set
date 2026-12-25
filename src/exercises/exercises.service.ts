import { type Insertable, type Kysely, type Selectable, sql } from 'kysely';

import type { Database, ExerciseTable } from '@/database/database.type';

import catalog from './catalog.json';

export type Exercise = Selectable<ExerciseTable>;
export type ExerciseSummary = Pick<
  Exercise,
  'slug' | 'name' | 'measure' | 'primaryMuscles' | 'equipment'
>;

export interface ExerciseFilters {
  search?: string;
  muscle?: string;
  usesMachine?: boolean;
}

const MACHINES = ['machine', 'cable'];

export function listExercises(
  db: Kysely<Database>,
  { search, muscle, usesMachine }: ExerciseFilters = {},
): Promise<ExerciseSummary[]> {
  let query = db
    .selectFrom('exercise')
    .select(['slug', 'name', 'measure', 'primaryMuscles', 'equipment'])
    .orderBy('name');

  if (search) {
    query = query.where('name', 'ilike', `%${escapeLike(search)}%`);
  }
  if (muscle) {
    query = query.where(sql<boolean>`${muscle} = any(${sql.ref('primaryMuscles')})`);
  }

  if (usesMachine === true) {
    query = query.where('equipment', 'in', MACHINES);
  }
  if (usesMachine === false) {
    query = query.where(eb =>
      eb.or([eb('equipment', 'is', null), eb('equipment', 'not in', MACHINES)]),
    );
  }

  return query.execute();
}

export function getExerciseBySlug(
  db: Kysely<Database>,
  slug: string,
): Promise<Exercise | undefined> {
  return db.selectFrom('exercise').selectAll().where('slug', '=', slug).executeTakeFirst();
}

export async function listMuscles(db: Kysely<Database>): Promise<string[]> {
  const rows = await db
    .selectFrom('exercise')
    .select(sql<string>`unnest(${sql.ref('primaryMuscles')})`.as('muscle'))
    .distinct()
    .orderBy('muscle')
    .execute();

  return rows.map(row => row.muscle);
}

export async function seedExercises(db: Kysely<Database>): Promise<number> {
  await db
    .insertInto('exercise')
    .values(catalog as Insertable<ExerciseTable>[])
    .onConflict(conflict =>
      conflict.column('slug').doUpdateSet(({ ref }) => ({
        name: ref('excluded.name'),
        measure: ref('excluded.measure'),
        instructions: ref('excluded.instructions'),
        primaryMuscles: ref('excluded.primaryMuscles'),
        secondaryMuscles: ref('excluded.secondaryMuscles'),
        equipment: ref('excluded.equipment'),
        images: ref('excluded.images'),
      })),
    )
    .execute();

  return catalog.length;
}

function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
