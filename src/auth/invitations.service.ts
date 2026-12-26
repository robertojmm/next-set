import { createHash, randomBytes } from 'node:crypto';
import { type Kysely, sql } from 'kysely';

import type { Database } from '@/database/database.type';

const DAYS_TO_EXPIRE = 7;
const MAX_WAITING = 3;

export async function createInvitation(
  db: Kysely<Database>,
  invitedBy: string | null = null,
): Promise<string> {
  const code = randomBytes(24).toString('base64url');

  await db
    .insertInto('invitation')
    .values({
      codeHash: hashCode(code),
      invitedBy,
      expiresAt: sql<Date>`now() + make_interval(days => ${DAYS_TO_EXPIRE})`,
    })
    .execute();

  return code;
}

export async function createFriendInvitation(
  db: Kysely<Database>,
  userId: string,
): Promise<string | undefined> {
  return db.transaction().execute(async trx => {
    await trx.selectFrom('user').select('id').where('id', '=', userId).forUpdate().execute();

    const waiting = await trx
      .selectFrom('invitation')
      .select('codeHash')
      .where('invitedBy', '=', userId)
      .where('usedAt', 'is', null)
      .where('expiresAt', '>', sql<Date>`now()`)
      .execute();

    return waiting.length < MAX_WAITING ? createInvitation(trx, userId) : undefined;
  });
}

export async function isInvitationOpen(db: Kysely<Database>, code: string): Promise<boolean> {
  const invitation = await db
    .selectFrom('invitation')
    .select('codeHash')
    .where('codeHash', '=', hashCode(code))
    .where('usedAt', 'is', null)
    .where('expiresAt', '>', sql<Date>`now()`)
    .executeTakeFirst();

  return invitation !== undefined;
}

export async function claimInvitation(db: Kysely<Database>, code: string): Promise<boolean> {
  const claimed = await db
    .updateTable('invitation')
    .set({ usedAt: sql<Date>`now()` })
    .where('codeHash', '=', hashCode(code))
    .where('usedAt', 'is', null)
    .where('expiresAt', '>', sql<Date>`now()`)
    .returning('codeHash')
    .executeTakeFirst();

  return claimed !== undefined;
}

export async function releaseInvitation(db: Kysely<Database>, code: string): Promise<void> {
  await db
    .updateTable('invitation')
    .set({ usedAt: null })
    .where('codeHash', '=', hashCode(code))
    .where('userId', 'is', null)
    .execute();
}

export async function assignInvitation(
  db: Kysely<Database>,
  code: string,
  userId: string,
): Promise<void> {
  await db
    .updateTable('invitation')
    .set({ userId })
    .where('codeHash', '=', hashCode(code))
    .execute();
}

function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}
