import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

import type { Weekday } from './weekday';

export async function getTrainingWeek(db: Kysely<Database>, userId: string): Promise<Weekday[]> {
  const week = await db
    .selectFrom('trainingWeek')
    .select('weekdays')
    .where('userId', '=', userId)
    .executeTakeFirst();

  return week?.weekdays ?? [];
}

export async function saveTrainingWeek(
  db: Kysely<Database>,
  userId: string,
  weekdays: Weekday[],
): Promise<void> {
  await db
    .insertInto('trainingWeek')
    .values({ userId, weekdays })
    .onConflict(conflict => conflict.column('userId').doUpdateSet({ weekdays }))
    .execute();
}
