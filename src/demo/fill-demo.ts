import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';
import type { RoutineExerciseInput } from '@/routines/routine.types';
import { createRoutine } from '@/routines/routines.service';

import { SAMPLE_DAYS_AGO, SAMPLE_ROUTINE, SAMPLE_WEIGHTS } from './sample';

const ONE_HOUR_MS = 60 * 60 * 1000;

export async function fillDemo(db: Kysely<Database>, userId: string, now: Date): Promise<void> {
  const routineId = await createRoutine(db, userId, SAMPLE_ROUTINE);

  for (const [index, daysAgo] of SAMPLE_DAYS_AGO.entries()) {
    const dayPosition = index % SAMPLE_ROUTINE.days.length;
    const round = Math.floor(index / SAMPLE_ROUTINE.days.length);
    const finishedAt = new Date(now.getTime() - daysAgo * 24 * ONE_HOUR_MS);
    const day = SAMPLE_ROUTINE.days[dayPosition];

    const workout = await db
      .insertInto('workout')
      .values({
        userId,
        routineId,
        routineName: SAMPLE_ROUTINE.name,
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
          amount: Math.max(minTarget, maxTarget - position * (weights ? 1 : 10)),
          completedAt,
        }));
      }),
    )
    .execute();
}
