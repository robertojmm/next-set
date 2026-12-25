import { randomUUID } from 'node:crypto';
import { APIError } from 'better-auth/api';
import type { Kysely } from 'kysely';

import type { Database } from '@/database/database.type';

import type { Auth } from './auth';
import { assignInvitation, claimInvitation, releaseInvitation } from './invitations.service';

export type SignUpProblem =
  | 'invalidInvitation'
  | 'usernameTaken'
  | 'invalidUsername'
  | 'invalidPassword';

const PROBLEMS_BY_CODE: Record<string, SignUpProblem> = {
  USERNAME_IS_ALREADY_TAKEN: 'usernameTaken',
  INVALID_USERNAME: 'invalidUsername',
  USERNAME_TOO_SHORT: 'invalidUsername',
  USERNAME_TOO_LONG: 'invalidUsername',
  PASSWORD_TOO_SHORT: 'invalidPassword',
  PASSWORD_TOO_LONG: 'invalidPassword',
};

export async function signUpWithInvitation(
  db: Kysely<Database>,
  auth: Auth,
  { code, username, password }: { code: string; username: string; password: string },
): Promise<SignUpProblem | null> {
  if (!(await claimInvitation(db, code))) {
    return 'invalidInvitation';
  }

  let userId: string;

  try {
    const { user } = await auth.api.signUpEmail({
      body: { username, name: username, password, email: `${randomUUID()}@no-email.invalid` },
    });
    userId = user.id;
  } catch (error) {
    await releaseInvitation(db, code);

    const problem = error instanceof APIError && PROBLEMS_BY_CODE[error.body?.code ?? ''];

    if (!problem) {
      throw error;
    }

    return problem;
  }

  await assignInvitation(db, code, userId);

  return null;
}
