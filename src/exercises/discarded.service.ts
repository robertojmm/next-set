import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

export async function listDiscarded(db: Kysely<Database>, userId: string): Promise<string[]> {
  const rows = await db
    .selectFrom('discardedExercise')
    .innerJoin('exercise', 'exercise.id', 'discardedExercise.exerciseId')
    .select('exercise.slug')
    .where('discardedExercise.userId', '=', userId)
    .orderBy('exercise.slug')
    .execute();

  return rows.map(({ slug }) => slug);
}

export async function discardExercise(
  db: Kysely<Database>,
  userId: string,
  slug: string,
): Promise<void> {
  await db
    .insertInto('discardedExercise')
    .columns(['userId', 'exerciseId'])
    .expression(eb =>
      eb
        .selectFrom('exercise')
        .select([eb.val(userId).as('userId'), 'exercise.id'])
        .where('slug', '=', slug),
    )
    .onConflict(conflict => conflict.doNothing())
    .execute();
}

export async function restoreExercise(
  db: Kysely<Database>,
  userId: string,
  slug: string,
): Promise<void> {
  await db
    .deleteFrom('discardedExercise')
    .where('userId', '=', userId)
    .where('exerciseId', 'in', eb =>
      eb.selectFrom('exercise').select('id').where('slug', '=', slug),
    )
    .execute();
}
