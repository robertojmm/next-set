import type { Kysely, Transaction } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type { Database } from '@/database/database.type';
import { exerciseName } from '@/exercises/localized';
import type { Language } from '@/i18n/language';

import {
  type Routine,
  type RoutineDayInput,
  type RoutineInput,
  type RoutineSummary,
  UnknownExerciseError,
} from './routine.types';

export function createRoutine(
  db: Kysely<Database>,
  userId: string,
  { name, days }: RoutineInput,
): Promise<string> {
  return db.transaction().execute(async trx => {
    const { id } = await trx
      .insertInto('routine')
      .values({ userId, name })
      .returning('id')
      .executeTakeFirstOrThrow();

    await insertDays(trx, id, days);

    return id;
  });
}

export async function listRoutines(
  db: Kysely<Database>,
  userId: string,
): Promise<RoutineSummary[]> {
  const routines = await db
    .selectFrom('routine')
    .leftJoin('routineDay', 'routineDay.routineId', 'routine.id')
    .select(({ fn }) => [
      'routine.id',
      'routine.name',
      fn.count<string>('routineDay.id').as('dayCount'),
    ])
    .where('routine.userId', '=', userId)
    .groupBy('routine.id')
    .orderBy('routine.name')
    .orderBy('routine.createdAt')
    .execute();

  return routines.map(routine => ({ ...routine, dayCount: Number(routine.dayCount) }));
}

export function listRoutinesWith(
  db: Kysely<Database>,
  userId: string,
  slug: string,
): Promise<{ id: string; name: string }[]> {
  return db
    .selectFrom('routine')
    .innerJoin('routineDay', 'routineDay.routineId', 'routine.id')
    .innerJoin('routineExercise', 'routineExercise.routineDayId', 'routineDay.id')
    .innerJoin('exercise', 'exercise.id', 'routineExercise.exerciseId')
    .select(['routine.id', 'routine.name'])
    .distinct()
    .where('routine.userId', '=', userId)
    .where('exercise.slug', '=', slug)
    .orderBy('routine.name')
    .execute();
}

export function getRoutine(
  db: Kysely<Database>,
  userId: string,
  routineId: string,
  language: Language,
): Promise<Routine | undefined> {
  return db
    .selectFrom('routine')
    .select(routine => [
      'routine.id',
      'routine.name',
      jsonArrayFrom(
        routine
          .selectFrom('routineDay')
          .select(day => [
            'routineDay.id',
            'routineDay.name',
            jsonArrayFrom(
              day
                .selectFrom('routineExercise')
                .innerJoin('exercise', 'exercise.id', 'routineExercise.exerciseId')
                .select([
                  'routineExercise.id',
                  'exercise.slug',
                  exerciseName(language).as('name'),
                  'exercise.measure',
                  'routineExercise.sets',
                  'routineExercise.minTarget',
                  'routineExercise.maxTarget',
                  'routineExercise.restSeconds',
                ])
                .whereRef('routineExercise.routineDayId', '=', 'routineDay.id')
                .orderBy('routineExercise.position'),
            ).as('exercises'),
          ])
          .whereRef('routineDay.routineId', '=', 'routine.id')
          .orderBy('routineDay.position'),
      ).as('days'),
    ])
    .where('routine.id', '=', routineId)
    .where('routine.userId', '=', userId)
    .executeTakeFirst();
}

export function updateRoutine(
  db: Kysely<Database>,
  userId: string,
  routineId: string,
  { name, days }: RoutineInput,
): Promise<boolean> {
  return db.transaction().execute(async trx => {
    const updated = await trx
      .updateTable('routine')
      .set({ name })
      .where('id', '=', routineId)
      .where('userId', '=', userId)
      .returning('id')
      .executeTakeFirst();

    if (!updated) {
      return false;
    }

    await trx.deleteFrom('routineDay').where('routineId', '=', routineId).execute();
    await insertDays(trx, routineId, days);

    return true;
  });
}

export async function deleteRoutine(
  db: Kysely<Database>,
  userId: string,
  routineId: string,
): Promise<boolean> {
  const deleted = await db
    .deleteFrom('routine')
    .where('id', '=', routineId)
    .where('userId', '=', userId)
    .returning('id')
    .executeTakeFirst();

  return deleted !== undefined;
}

async function insertDays(
  trx: Transaction<Database>,
  routineId: string,
  days: RoutineDayInput[],
): Promise<void> {
  const exerciseIds = await findExerciseIds(trx, days);

  for (const [position, { name, exercises }] of days.entries()) {
    const { id: routineDayId } = await trx
      .insertInto('routineDay')
      .values({ routineId, position, name })
      .returning('id')
      .executeTakeFirstOrThrow();

    if (exercises.length === 0) {
      continue;
    }

    await trx
      .insertInto('routineExercise')
      .values(
        exercises.map(({ slug, sets, minTarget, maxTarget, restSeconds }, index) => ({
          routineDayId,
          exerciseId: exerciseIds[slug],
          position: index,
          sets,
          minTarget,
          maxTarget,
          restSeconds,
        })),
      )
      .execute();
  }
}

async function findExerciseIds(
  trx: Transaction<Database>,
  days: RoutineDayInput[],
): Promise<Record<string, string>> {
  const slugs = [...new Set(days.flatMap(day => day.exercises.map(({ slug }) => slug)))];

  if (slugs.length === 0) {
    return {};
  }

  const exercises = await trx
    .selectFrom('exercise')
    .select(['id', 'slug'])
    .where('slug', 'in', slugs)
    .execute();
  const ids = new Map(exercises.map(({ id, slug }) => [slug, id]));
  const unknown = slugs.filter(slug => !ids.has(slug));

  if (unknown.length > 0) {
    throw new UnknownExerciseError(unknown);
  }

  return Object.fromEntries(ids);
}
