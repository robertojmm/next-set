import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

import type { Auth } from './auth';
import { generateRecoveryCode, hashRecoveryCode } from './recovery-code';

export type RecoveryProblem = 'refused' | 'invalidPassword';
export type Recovery = { code: string } | { problem: RecoveryProblem };

export async function createRecoveryCode(db: Kysely<Database>, userId: string): Promise<string> {
  const code = generateRecoveryCode();
  const codeHash = hashRecoveryCode(code) as string;

  await db
    .insertInto('recoveryCode')
    .values({ userId, codeHash })
    .onConflict(conflict =>
      conflict.column('userId').doUpdateSet({ codeHash, createdAt: new Date() }),
    )
    .execute();

  return code;
}

export async function findRecoveryCodeDate(
  db: Kysely<Database>,
  userId: string,
): Promise<Date | undefined> {
  const row = await db
    .selectFrom('recoveryCode')
    .select('createdAt')
    .where('userId', '=', userId)
    .executeTakeFirst();

  return row?.createdAt;
}

export async function recoverAccount(
  db: Kysely<Database>,
  auth: Auth,
  { username, code, newPassword }: { username: string; code: string; newPassword: string },
): Promise<Recovery> {
  const { password } = await auth.$context;
  const { minPasswordLength, maxPasswordLength } = password.config;

  if (newPassword.length < minPasswordLength || newPassword.length > maxPasswordLength) {
    return { problem: 'invalidPassword' };
  }

  const codeHash = hashRecoveryCode(code);

  if (!codeHash) {
    return { problem: 'refused' };
  }

  const passwordHash = await password.hash(newPassword);

  return db.transaction().execute(async (trx): Promise<Recovery> => {
    const used = await trx
      .deleteFrom('recoveryCode')
      .where('codeHash', '=', codeHash)
      .where('userId', 'in', eb =>
        eb.selectFrom('user').select('id').where('username', '=', username.trim().toLowerCase()),
      )
      .returning('userId')
      .executeTakeFirst();

    if (!used) {
      return { problem: 'refused' };
    }

    await trx
      .updateTable('account')
      .set({ password: passwordHash, updatedAt: new Date() })
      .where('userId', '=', used.userId)
      .where('providerId', '=', 'credential')
      .execute();
    await trx.deleteFrom('session').where('userId', '=', used.userId).execute();

    return { code: await createRecoveryCode(trx, used.userId) };
  });
}
