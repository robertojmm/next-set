import { type Kysely, sql } from 'kysely';

import type { Database } from '@/database/database.type';

export interface BestSet {
  workoutId: string;
  startedAt: Date;
  weightKg: number | null;
  amount: number;
}

export async function listBestSets(
  db: Kysely<Database>,
  userId: string,
  exerciseId: string,
): Promise<BestSet[]> {
  const sets = await db
    .selectFrom('workoutSet')
    .innerJoin('workoutExercise', 'workoutExercise.id', 'workoutSet.workoutExerciseId')
    .innerJoin('workout', 'workout.id', 'workoutExercise.workoutId')
    .distinctOn('workout.id')
    .select(['workout.id as workoutId', 'workout.startedAt', 'weightKg', 'amount'])
    .where('workout.userId', '=', userId)
    .where('workout.finishedAt', 'is not', null)
    .where('workoutExercise.exerciseId', '=', exerciseId)
    .orderBy('workout.id')
    .orderBy(sql`coalesce(weight_kg, 0)`, 'desc')
    .orderBy('amount', 'desc')
    .execute();

  return sets
    .map(set => ({ ...set, weightKg: set.weightKg === null ? null : Number(set.weightKg) }))
    .sort((one, other) => one.startedAt.getTime() - other.startedAt.getTime());
}

export function findRecord(sets: BestSet[]): BestSet | undefined {
  return sets.reduce<BestSet | undefined>((best, set) => {
    const difference = (set.weightKg ?? 0) - (best?.weightKg ?? 0);
    const isBetter = difference > 0 || (difference === 0 && set.amount > (best?.amount ?? 0));

    return isBetter ? set : best;
  }, undefined);
}
