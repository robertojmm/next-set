import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import type { RoutineExerciseInput, RoutineInput } from '@/routines/routine.types';
import { createRoutine } from '@/routines/routines.service';
import { saveTrainingWeek } from '@/training/training-week.service';
import { getWeekday } from '@/training/weekday';

import { SAMPLE_DAYS_AGO, SAMPLE_WEIGHTS } from './sample';

const ONE_HOUR_MS = 60 * 60 * 1000;

export async function fillDemo(
  db: Kysely<Database>,
  userId: string,
  routine: RoutineInput,
  now: Date,
): Promise<void> {
  const routineId = await createRoutine(db, userId, routine);
  const lastDays = SAMPLE_DAYS_AGO.slice(-routine.days.length);

  await saveTrainingWeek(
    db,
    userId,
    lastDays.map(daysAgo => getWeekday(new Date(now.getTime() - daysAgo * 24 * ONE_HOUR_MS))),
  );

  for (const [index, daysAgo] of SAMPLE_DAYS_AGO.entries()) {
    const dayPosition = index % routine.days.length;
    const round = Math.floor(index / routine.days.length);
    const finishedAt = new Date(now.getTime() - daysAgo * 24 * ONE_HOUR_MS);
    const day = routine.days[dayPosition];

    const workout = await db
      .insertInto('workout')
      .values({
        userId,
        routineId,
        routineName: routine.name,
        dayPosition,
        name: day.name,
        startedAt: new Date(finishedAt.getTime() - ONE_HOUR_MS),
        finishedAt,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    await fillWorkout(db, workout.id, day.exercises, round, finishedAt);
  }
}

async function fillWorkout(
  db: Kysely<Database>,
  workoutId: string,
  exercises: RoutineExerciseInput[],
  round: number,
  completedAt: Date,
): Promise<void> {
  const catalog = await db
    .selectFrom('exercise')
    .select(['id', 'slug'])
    .where(
      'slug',
      'in',
      exercises.map(({ slug }) => slug),
    )
    .execute();
  const idBySlug = new Map(catalog.map(({ id, slug }) => [slug, id]));

  const rows = await db
    .insertInto('workoutExercise')
    .values(
      exercises.map(({ slug, ...plan }, position) => ({
        ...plan,
        workoutId,
        position,
        exerciseId: idBySlug.get(slug) as string,
      })),
    )
    .returning(['id', 'position'])
    .execute();

  await db
    .insertInto('workoutSet')
    .values(
      rows.flatMap(row => {
        const { slug, sets, minTarget, maxTarget } = exercises[row.position];
        const weights = SAMPLE_WEIGHTS[slug];

        return Array.from({ length: sets }, (_, position) => ({
          workoutExerciseId: row.id,
          position,
          weightKg: weights ? weights.startKg + weights.stepKg * round : null,
          amount: weights?.reachesMax
            ? maxTarget
            : Math.max(minTarget, maxTarget - position * (weights ? 1 : 10)),
          completedAt,
        }));
      }),
    )
    .execute();
}
