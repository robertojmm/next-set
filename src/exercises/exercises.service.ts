import { type Insertable, type Kysely, type RawBuilder, type Selectable, sql } from 'kysely';

import type { Database, ExerciseTable } from '@/database/database.type';
import type { Language } from '@/i18n/language';

import catalog from './catalog.json';
import { exerciseInstructions, exerciseName } from './localized';

export type Exercise = Omit<Selectable<ExerciseTable>, 'nameEs' | 'instructionsEs'>;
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
const ACCENTED = 'áéíóúüñÁÉÍÓÚÜÑ';
const UNACCENTED = 'aeiouunAEIOUUN';

export function listExercises(
  db: Kysely<Database>,
  language: Language,
  { search, muscle, usesMachine }: ExerciseFilters = {},
): Promise<ExerciseSummary[]> {
  let query = db
    .selectFrom('exercise')
    .select(['slug', exerciseName(language).as('name'), 'measure', 'primaryMuscles', 'equipment'])
    .orderBy(withoutAccents(exerciseName(language)));

  if (search) {
    query = query.where(
      withoutAccents(exerciseName(language)),
      'ilike',
      withoutAccents(sql<string>`${`%${escapeLike(search)}%`}::text`),
    );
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
  language: Language,
  slug: string,
): Promise<Exercise | undefined> {
  return db
    .selectFrom('exercise')
    .select([
      'id',
      'slug',
      exerciseName(language).as('name'),
      'measure',
      exerciseInstructions(language).as('instructions'),
      'primaryMuscles',
      'secondaryMuscles',
      'equipment',
      'images',
      'createdAt',
    ])
    .where('slug', '=', slug)
    .executeTakeFirst();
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
        nameEs: ref('excluded.nameEs'),
        measure: ref('excluded.measure'),
        instructions: ref('excluded.instructions'),
        instructionsEs: ref('excluded.instructionsEs'),
        primaryMuscles: ref('excluded.primaryMuscles'),
        secondaryMuscles: ref('excluded.secondaryMuscles'),
        equipment: ref('excluded.equipment'),
        images: ref('excluded.images'),
      })),
    )
    .execute();

  return catalog.length;
}

function withoutAccents(text: RawBuilder<string>): RawBuilder<string> {
  return sql<string>`translate(${text}, ${ACCENTED}, ${UNACCENTED})`;
}

function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
