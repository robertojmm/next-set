import { randomUUID } from 'node:crypto';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

export type SendPush = (endpoint: string) => Promise<'sent' | 'expired'>;

export async function saveSubscription(
  db: Kysely<Database>,
  userId: string,
  endpoint: string,
): Promise<void> {
  await db
    .insertInto('pushSubscription')
    .values({ endpoint, userId })
    .onConflict(conflict => conflict.column('endpoint').doUpdateSet({ userId }))
    .execute();
}

export async function startRest(db: Kysely<Database>, userId: string): Promise<string> {
  const id = randomUUID();

  await db
    .insertInto('rest')
    .values({ userId, id })
    .onConflict(conflict => conflict.column('userId').doUpdateSet({ id }))
    .execute();

  return id;
}

export async function cancelRest(db: Kysely<Database>, userId: string): Promise<void> {
  await db.deleteFrom('rest').where('userId', '=', userId).execute();
}

export async function endRest(
  db: Kysely<Database>,
  userId: string,
  restId: string,
  send: SendPush,
): Promise<void> {
  const ended = await db
    .deleteFrom('rest')
    .where('userId', '=', userId)
    .where('id', '=', restId)
    .returning('id')
    .executeTakeFirst();

  if (!ended) {
    return;
  }

  const subscriptions = await db
    .selectFrom('pushSubscription')
    .select('endpoint')
    .where('userId', '=', userId)
    .execute();

  await Promise.all(
    subscriptions.map(async ({ endpoint }) => {
      try {
        if ((await send(endpoint)) === 'expired') {
          await db.deleteFrom('pushSubscription').where('endpoint', '=', endpoint).execute();
        }
      } catch (error) {
        console.error('A rest notification could not be sent', error);
      }
    }),
  );
}
