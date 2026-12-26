import { createHmac, randomUUID } from 'node:crypto';
import { type Kysely, sql } from 'kysely';

import type { Database } from '@/database/database.type';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export interface Visitor {
  ip: string | null;
  secret: string;
}

export interface VisitorLimit {
  name: string;
  max: number;
  windowMs: number;
}

export async function isWithinLimit(
  db: Kysely<Database>,
  { ip, secret }: Visitor,
  { name, max, windowMs }: VisitorLimit,
  now = new Date(),
): Promise<boolean> {
  if (!ip) {
    return true;
  }

  await db
    .deleteFrom('rateLimit')
    .where(eb =>
      eb.or([
        eb('lastRequest', '<=', String(now.getTime() - ONE_DAY_MS)),
        eb.and([
          eb('key', 'like', `${name}:%`),
          eb('lastRequest', '<=', String(now.getTime() - windowMs)),
        ]),
      ]),
    )
    .execute();

  const { count } = await db
    .insertInto('rateLimit')
    .values({
      id: randomUUID(),
      key: `${name}:${createHmac('sha256', secret).update(ip).digest('hex')}`,
      count: 1,
      lastRequest: String(now.getTime()),
    })
    .onConflict(conflict =>
      conflict.column('key').doUpdateSet({ count: sql<number>`${sql.ref('rateLimit.count')} + 1` }),
    )
    .returning('count')
    .executeTakeFirstOrThrow();

  return count <= max;
}
