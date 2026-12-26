'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { type AccountProblem, changePassword, deleteAccount } from '@/auth/account.service';
import { getAuth } from '@/auth/auth';
import { requireMember } from '@/auth/session';
import { getVisitor } from '@/auth/visitor';
import { isWithinLimit } from '@/auth/visitor-limit';
import { getDatabase } from '@/database/connection';

const LIMIT = { name: 'account', max: 10, windowMs: 15 * 60 * 1000 };

export type AccountState = AccountProblem | 'busy' | null;

export async function savePassword(_previous: AccountState, form: FormData): Promise<AccountState> {
  await requireMember();

  if (!(await isWithinLimit(getDatabase(), await getVisitor(), LIMIT))) {
    return 'busy';
  }

  const problem = await changePassword(getAuth(), await headers(), {
    currentPassword: String(form.get('current') ?? ''),
    newPassword: String(form.get('new') ?? ''),
  });

  if (problem) {
    return problem;
  }

  redirect('/account?password=changed');
}

export async function removeAccount(
  _previous: AccountState,
  form: FormData,
): Promise<AccountState> {
  const user = await requireMember();

  if (!(await isWithinLimit(getDatabase(), await getVisitor(), LIMIT))) {
    return 'busy';
  }

  const password = String(form.get('password') ?? '');

  if (!(await deleteAccount(getDatabase(), getAuth(), user.id, password))) {
    return 'wrongPassword';
  }

  await getAuth().api.signOut({ headers: await headers() });
  redirect('/sign-in');
}
