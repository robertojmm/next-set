import { type Kysely, sql } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type { Database, Measure } from '@/database/database.type';
import { exerciseName } from '@/exercises/localized';
import type { Language } from '@/i18n/language';

import type {
  NextDay,
  SetInput,
  Today,
  Workout,
  WorkoutExercise,
  WorkoutSummary,
} from './workout.types';

const FREE_TARGETS: Record<Measure, { minTarget: number; maxTarget: number }> = {
  reps: { minTarget: 8, maxTarget: 12 },
  time: { minTarget: 30, maxTarget: 60 },
};

export async function getToday(db: Kysely<Database>, userId: string): Promise<Today> {
  const [open, next] = await Promise.all([findOpenWorkout(db, userId), findNextDay(db, userId)]);

  return { open, next };
}

export function startRoutineDay(
  db: Kysely<Database>,
  userId: string,
  routineId: string,
  position: number,
): Promise<string | undefined> {
  return db.transaction().execute(async trx => {
    const day = await trx
      .selectFrom('routineDay')
      .innerJoin('routine', 'routine.id', 'routineDay.routineId')
      .select(['routineDay.id', 'routineDay.name', 'routine.name as routineName'])
      .where('routine.id', '=', routineId)
      .where('routine.userId', '=', userId)
      .where('routineDay.position', '=', position)
      .executeTakeFirst();

    if (!day) {
      return undefined;
    }

    const workout = await trx
      .insertInto('workout')
      .values({
        userId,
        routineId,
        routineName: day.routineName,
        dayPosition: position,
        name: day.name,
      })
      .onConflict(conflict => conflict.doNothing())
      .returning('id')
      .executeTakeFirst();

    if (!workout) {
      return (await findOpenWorkout(trx, userId))?.id;
    }

    await trx
      .insertInto('workoutExercise')
      .columns([
        'workoutId',
        'exerciseId',
        'position',
        'sets',
        'minTarget',
        'maxTarget',
        'restSeconds',
      ])
      .expression(
        trx
          .selectFrom('routineExercise')
          .select([
            sql<string>`${workout.id}::uuid`.as('workoutId'),
            'exerciseId',
            'position',
            'sets',
            'minTarget',
            'maxTarget',
            'restSeconds',
          ])
          .where('routineDayId', '=', day.id),
      )
      .execute();

    return workout.id;
  });
}

export async function startFreeWorkout(
  db: Kysely<Database>,
  userId: string,
): Promise<string | undefined> {
  const workout = await db
    .insertInto('workout')
    .values({ userId, name: 'Free workout' })
    .onConflict(conflict => conflict.doNothing())
    .returning('id')
    .executeTakeFirst();

  return workout?.id ?? (await findOpenWorkout(db, userId))?.id;
}

export async function getWorkout(
  db: Kysely<Database>,
  userId: string,
  workoutId: string,
  language: Language,
): Promise<Workout | undefined> {
  const workout = await db
    .selectFrom('workout')
    .select(['id', 'name', 'routineName', 'startedAt', 'finishedAt'])
    .where('id', '=', workoutId)
    .where('userId', '=', userId)
    .executeTakeFirst();

  if (!workout) {
    return undefined;
  }

  const exercises = await db
    .selectFrom('workoutExercise')
    .innerJoin('exercise', 'exercise.id', 'workoutExercise.exerciseId')
    .select(eb => [
      'workoutExercise.id',
      'workoutExercise.exerciseId',
      'exercise.slug',
      exerciseName(language).as('name'),
      'exercise.measure',
      'exercise.equipment',
      'workoutExercise.sets',
      'workoutExercise.minTarget',
      'workoutExercise.maxTarget',
      'workoutExercise.restSeconds',
      jsonArrayFrom(
        eb
          .selectFrom('workoutSet')
          .select(['position', sql<number | null>`weight_kg`.as('weightKg'), 'amount'])
          .whereRef('workoutSet.workoutExerciseId', '=', 'workoutExercise.id')
          .orderBy('position'),
      ).as('done'),
    ])
    .where('workoutExercise.workoutId', '=', workoutId)
    .orderBy('workoutExercise.position')
    .execute();

  const previous = await findPreviousSets(
    db,
    userId,
    workout.startedAt,
    exercises.map(({ exerciseId }) => exerciseId),
  );

  return {
    ...workout,
    exercises: exercises.map(
      ({ exerciseId, ...exercise }): WorkoutExercise => ({
        ...exercise,
        previous: previous.get(exerciseId) ?? [],
      }),
    ),
  };
}

export async function saveSet(
  db: Kysely<Database>,
  userId: string,
  workoutExerciseId: string,
  { position, weightKg, amount }: SetInput,
): Promise<boolean> {
  if (!(await isInOpenWorkout(db, userId, workoutExerciseId))) {
    return false;
  }

  await db
    .insertInto('workoutSet')
    .values({ workoutExerciseId, position, weightKg, amount })
    .onConflict(conflict =>
      conflict.columns(['workoutExerciseId', 'position']).doUpdateSet({ weightKg, amount }),
    )
    .execute();

  return true;
}

export async function removeSet(
  db: Kysely<Database>,
  userId: string,
  workoutExerciseId: string,
  position: number,
): Promise<boolean> {
  if (!(await isInOpenWorkout(db, userId, workoutExerciseId))) {
    return false;
  }

  await db
    .deleteFrom('workoutSet')
    .where('workoutExerciseId', '=', workoutExerciseId)
    .where('position', '=', position)
    .execute();

  return true;
}

export async function addExercise(
  db: Kysely<Database>,
  userId: string,
  workoutId: string,
  slug: string,
): Promise<boolean> {
  const workout = await findOpenWorkout(db, userId);
  const exercise = await db
    .selectFrom('exercise')
    .select(['id', 'measure'])
    .where('slug', '=', slug)
    .executeTakeFirst();

  if (workout?.id !== workoutId || !exercise) {
    return false;
  }

  await db
    .insertInto('workoutExercise')
    .values(eb => ({
      workoutId,
      exerciseId: exercise.id,
      position: eb
        .selectFrom('workoutExercise')
        .select(sql<number>`coalesce(max(position) + 1, 0)`.as('position'))
        .where('workoutId', '=', workoutId),
      sets: 3,
      ...FREE_TARGETS[exercise.measure],
      restSeconds: 90,
    }))
    .execute();

  return true;
}

export async function swapExercise(
  db: Kysely<Database>,
  userId: string,
  workoutExerciseId: string,
  slug: string,
): Promise<boolean> {
  if (!(await isInOpenWorkout(db, userId, workoutExerciseId))) {
    return false;
  }

  const [current, chosen] = await Promise.all([
    db
      .selectFrom('workoutExercise')
      .innerJoin('exercise', 'exercise.id', 'workoutExercise.exerciseId')
      .select('exercise.measure')
      .where('workoutExercise.id', '=', workoutExerciseId)
      .executeTakeFirst(),
    db.selectFrom('exercise').select(['id', 'measure']).where('slug', '=', slug).executeTakeFirst(),
  ]);

  if (!current || !chosen) {
    return false;
  }

  const swapped = await db
    .updateTable('workoutExercise')
    .set({
      exerciseId: chosen.id,
      ...(chosen.measure !== current.measure && FREE_TARGETS[chosen.measure]),
    })
    .where('id', '=', workoutExerciseId)
    .where(({ not, exists, selectFrom }) =>
      not(
        exists(
          selectFrom('workoutSet')
            .select('workoutSet.position')
            .where('workoutSet.workoutExerciseId', '=', workoutExerciseId),
        ),
      ),
    )
    .returning('id')
    .executeTakeFirst();

  return swapped !== undefined;
}

export async function removeExercise(
  db: Kysely<Database>,
  userId: string,
  workoutExerciseId: string,
): Promise<boolean> {
  if (!(await isInOpenWorkout(db, userId, workoutExerciseId))) {
    return false;
  }

  await db.deleteFrom('workoutExercise').where('id', '=', workoutExerciseId).execute();

  return true;
}

export async function finishWorkout(
  db: Kysely<Database>,
  userId: string,
  workoutId: string,
): Promise<boolean> {
  const finished = await db
    .updateTable('workout')
    .set({ finishedAt: sql<Date>`now()` })
    .where('id', '=', workoutId)
    .where('userId', '=', userId)
    .where('finishedAt', 'is', null)
    .where(({ exists, selectFrom }) =>
      exists(
        selectFrom('workoutSet')
          .innerJoin('workoutExercise', 'workoutExercise.id', 'workoutSet.workoutExerciseId')
          .select('workoutSet.position')
          .where('workoutExercise.workoutId', '=', workoutId),
      ),
    )
    .returning('id')
    .executeTakeFirst();

  return finished !== undefined;
}

export async function moveWorkout(
  db: Kysely<Database>,
  userId: string,
  workoutId: string,
  startedAt: Date,
): Promise<boolean> {
  const moved = await db
    .updateTable('workout')
    .set({
      startedAt,
      finishedAt: sql<Date>`${startedAt}::timestamptz + (finished_at - started_at)`,
    })
    .where('id', '=', workoutId)
    .where('userId', '=', userId)
    .where('finishedAt', 'is not', null)
    .returning('id')
    .executeTakeFirst();

  return moved !== undefined;
}

export async function deleteWorkout(
  db: Kysely<Database>,
  userId: string,
  workoutId: string,
): Promise<boolean> {
  const deleted = await db
    .deleteFrom('workout')
    .where('id', '=', workoutId)
    .where('userId', '=', userId)
    .returning('id')
    .executeTakeFirst();

  return deleted !== undefined;
}

export async function listWorkouts(
  db: Kysely<Database>,
  userId: string,
): Promise<WorkoutSummary[]> {
  const workouts = await db
    .selectFrom('workout')
    .leftJoin('workoutExercise', 'workoutExercise.workoutId', 'workout.id')
    .leftJoin('workoutSet', 'workoutSet.workoutExerciseId', 'workoutExercise.id')
    .select(({ fn }) => [
      'workout.id',
      'workout.name',
      'workout.routineName',
      'workout.startedAt',
      fn.count<string>('workoutSet.position').as('setCount'),
    ])
    .where('workout.userId', '=', userId)
    .where('workout.finishedAt', 'is not', null)
    .groupBy('workout.id')
    .orderBy('workout.startedAt', 'desc')
    .execute();

  return workouts.map(workout => ({ ...workout, setCount: Number(workout.setCount) }));
}

export async function findLastWorkoutDate(
  db: Kysely<Database>,
  userId: string,
): Promise<Date | undefined> {
  const last = await db
    .selectFrom('workout')
    .select('startedAt')
    .where('userId', '=', userId)
    .where('finishedAt', 'is not', null)
    .orderBy('startedAt', 'desc')
    .executeTakeFirst();

  return last?.startedAt;
}

function findOpenWorkout(db: Kysely<Database>, userId: string) {
  return db
    .selectFrom('workout')
    .select(['id', 'name', 'routineName'])
    .where('userId', '=', userId)
    .where('finishedAt', 'is', null)
    .executeTakeFirst();
}

async function findNextDay(db: Kysely<Database>, userId: string): Promise<NextDay | undefined> {
  const last = await db
    .selectFrom('workout')
    .innerJoin('routine', 'routine.id', 'workout.routineId')
    .select(['routine.id', 'routine.name', 'workout.dayPosition'])
    .where('workout.userId', '=', userId)
    .where('workout.finishedAt', 'is not', null)
    .orderBy('workout.startedAt', 'desc')
    .executeTakeFirst();
  const routine =
    last ??
    (await db
      .selectFrom('routine')
      .select(['id', 'name'])
      .where('userId', '=', userId)
      .orderBy('createdAt', 'desc')
      .executeTakeFirst());

  if (!routine) {
    return undefined;
  }

  const days = await db
    .selectFrom('routineDay')
    .select(['position', 'name'])
    .where('routineId', '=', routine.id)
    .orderBy('position')
    .execute();
  const lastPosition = last?.dayPosition ?? -1;
  const day = days.find(({ position }) => position > lastPosition) ?? days[0];

  return day && { routineId: routine.id, routineName: routine.name, ...day };
}

async function findPreviousSets(
  db: Kysely<Database>,
  userId: string,
  before: Date,
  exerciseIds: string[],
): Promise<Map<string, SetInput[]>> {
  if (exerciseIds.length === 0) {
    return new Map();
  }

  const rows = await db
    .selectFrom('workoutExercise')
    .innerJoin('workout', 'workout.id', 'workoutExercise.workoutId')
    .distinctOn('workoutExercise.exerciseId')
    .select(eb => [
      'workoutExercise.exerciseId',
      jsonArrayFrom(
        eb
          .selectFrom('workoutSet')
          .select(['position', sql<number | null>`weight_kg`.as('weightKg'), 'amount'])
          .whereRef('workoutSet.workoutExerciseId', '=', 'workoutExercise.id')
          .orderBy('position'),
      ).as('sets'),
    ])
    .where('workout.userId', '=', userId)
    .where('workout.finishedAt', 'is not', null)
    .where('workout.startedAt', '<', before)
    .where('workoutExercise.exerciseId', 'in', exerciseIds)
    .where(({ exists, selectFrom }) =>
      exists(
        selectFrom('workoutSet')
          .select('workoutSet.position')
          .whereRef('workoutSet.workoutExerciseId', '=', 'workoutExercise.id'),
      ),
    )
    .orderBy('workoutExercise.exerciseId')
    .orderBy('workout.startedAt', 'desc')
    .orderBy('workoutExercise.position')
    .execute();

  return new Map(rows.map(({ exerciseId, sets }) => [exerciseId, sets]));
}

async function isInOpenWorkout(
  db: Kysely<Database>,
  userId: string,
  workoutExerciseId: string,
): Promise<boolean> {
  const found = await db
    .selectFrom('workoutExercise')
    .innerJoin('workout', 'workout.id', 'workoutExercise.workoutId')
    .select('workout.id')
    .where('workoutExercise.id', '=', workoutExerciseId)
    .where('workout.userId', '=', userId)
    .where('workout.finishedAt', 'is', null)
    .executeTakeFirst();

  return found !== undefined;
}
