import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { type Kysely, sql } from 'kysely';

import type { Auth } from '@/auth/auth';
import type { Database } from '@/database/database.type';

import { fillDemo } from './fill-demo';

export const DEMO_HOURS = 24;
export const MAX_OPEN_DEMOS = 300;
export const MAX_DEMOS_PER_VISITOR = 5;

const ONE_HOUR_MS = 60 * 60 * 1000;

export type DemoProblem = 'busy' | 'full';
export type OpenedDemo = { username: string; password: string } | { problem: DemoProblem };

export async function openDemo(
  db: Kysely<Database>,
  auth: Auth,
  visitor: { ip: string | null; secret: string },
  now = new Date(),
): Promise<OpenedDemo> {
  await forgetOldDemos(db, now);

  if (visitor.ip && !(await countVisit(db, hashIp(visitor.ip, visitor.secret), now))) {
    return { problem: 'busy' };
  }

  const { count } = await db
    .selectFrom('user')
    .select(({ fn }) => fn.countAll().as('count'))
    .where('isDemo', '=', true)
    .executeTakeFirstOrThrow();

  if (Number(count) >= MAX_OPEN_DEMOS) {
    return { problem: 'full' };
  }

  const username = `demo_${randomBytes(6).toString('hex')}`;
  const password = randomBytes(24).toString('base64url');
  const userId = await createDemoUser(auth, username, password, now);

  try {
    await fillDemo(db, userId, now);
  } catch (error) {
    await db.deleteFrom('user').where('id', '=', userId).execute();
    throw error;
  }

  return { username, password };
}

async function createDemoUser(
  auth: Auth,
  username: string,
  password: string,
  now: Date,
): Promise<string> {
  const { internalAdapter, password: passwords } = await auth.$context;
  const user = await internalAdapter.createUser(
    {
      name: 'Demo',
      email: `${randomUUID()}@no-email.invalid`,
      emailVerified: false,
      username,
      displayUsername: 'Demo',
      isDemo: true,
      createdAt: now,
    },
    { method: 'anonymous' },
  );

  await internalAdapter.linkAccount({
    userId: user.id,
    providerId: 'credential',
    accountId: user.id,
    password: await passwords.hash(password),
  });

  return user.id;
}

async function forgetOldDemos(db: Kysely<Database>, now: Date): Promise<void> {
  await db
    .deleteFrom('user')
    .where('isDemo', '=', true)
    .where('createdAt', '<', new Date(now.getTime() - DEMO_HOURS * ONE_HOUR_MS))
    .execute();
  await db
    .deleteFrom('rateLimit')
    .where('key', 'like', 'demo:%')
    .where('lastRequest', '<=', String(now.getTime() - ONE_HOUR_MS))
    .execute();
}

async function countVisit(db: Kysely<Database>, visitor: string, now: Date): Promise<boolean> {
  const { count } = await db
    .insertInto('rateLimit')
    .values({
      id: randomUUID(),
      key: `demo:${visitor}`,
      count: 1,
      lastRequest: String(now.getTime()),
    })
    .onConflict(conflict =>
      conflict.column('key').doUpdateSet({ count: sql<number>`${sql.ref('rateLimit.count')} + 1` }),
    )
    .returning('count')
    .executeTakeFirstOrThrow();

  return count <= MAX_DEMOS_PER_VISITOR;
}

function hashIp(ip: string, secret: string): string {
  return createHmac('sha256', secret).update(ip).digest('hex');
}
