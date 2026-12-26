import { randomBytes, randomUUID } from 'node:crypto';
import type { Kysely } from 'kysely';

import type { Auth } from '@/auth/auth';
import { isWithinLimit, type Visitor } from '@/auth/visitor-limit';
import type { Database } from '@/database/database.type';
import type { Language } from '@/i18n/language';
import { TEXTS } from '@/i18n/texts';

import { fillDemo } from './fill-demo';
import { buildSampleRoutine } from './sample';

export const DEMO_HOURS = 24;
export const MAX_OPEN_DEMOS = 300;
export const MAX_DEMOS_PER_VISITOR = 5;

const ONE_HOUR_MS = 60 * 60 * 1000;
const VISITOR_LIMIT = { name: 'demo', max: MAX_DEMOS_PER_VISITOR, windowMs: ONE_HOUR_MS };

export type DemoProblem = 'busy' | 'full';
export type OpenedDemo = { username: string; password: string } | { problem: DemoProblem };

export async function openDemo(
  db: Kysely<Database>,
  auth: Auth,
  visitor: Visitor,
  language: Language,
  now = new Date(),
): Promise<OpenedDemo> {
  await forgetOldDemos(db, now);

  if (!(await isWithinLimit(db, visitor, VISITOR_LIMIT, now))) {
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
    await fillDemo(db, userId, buildSampleRoutine(TEXTS[language].demoRoutine), now);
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
}
