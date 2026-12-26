import { APIError } from 'better-auth/api';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

import type { Auth } from './auth';

export type AccountProblem = 'wrongPassword' | 'invalidPassword';

const PROBLEMS_BY_CODE: Record<string, AccountProblem> = {
  INVALID_PASSWORD: 'wrongPassword',
  PASSWORD_TOO_SHORT: 'invalidPassword',
  PASSWORD_TOO_LONG: 'invalidPassword',
};

export async function changePassword(
  auth: Auth,
  headers: Headers,
  passwords: { currentPassword: string; newPassword: string },
): Promise<AccountProblem | null> {
  try {
    await auth.api.changePassword({ headers, body: { ...passwords, revokeOtherSessions: true } });
  } catch (error) {
    const problem = error instanceof APIError && PROBLEMS_BY_CODE[error.body?.code ?? ''];

    if (!problem) {
      throw error;
    }

    return problem;
  }

  return null;
}

export async function deleteAccount(
  db: Kysely<Database>,
  auth: Auth,
  userId: string,
  password: string,
): Promise<boolean> {
  const { password: passwords } = await auth.$context;
  const account = await db
    .selectFrom('account')
    .select('password')
    .where('userId', '=', userId)
    .where('providerId', '=', 'credential')
    .executeTakeFirst();

  if (
    !account?.password ||
    password.length > passwords.config.maxPasswordLength ||
    !(await passwords.verify({ hash: account.password, password }))
  ) {
    return false;
  }

  await db.deleteFrom('user').where('id', '=', userId).execute();

  return true;
}
