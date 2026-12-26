'use server';

import { headers } from 'next/headers';

import { getAuth } from '@/auth/auth';
import { type RecoveryProblem, recoverAccount } from '@/auth/recovery.service';
import { getVisitor } from '@/auth/visitor';
import { isWithinLimit } from '@/auth/visitor-limit';
import { getDatabase } from '@/database/connection';

const LIMIT = { name: 'recover', max: 10, windowMs: 15 * 60 * 1000 };

export interface RecoverState {
  username: string;
  problem: RecoveryProblem | 'busy' | null;
  code: string | null;
}

export async function recover(_previous: RecoverState, form: FormData): Promise<RecoverState> {
  const username = String(form.get('username') ?? '').trim();
  const password = String(form.get('password') ?? '');

  if (!(await isWithinLimit(getDatabase(), await getVisitor(), LIMIT))) {
    return { username, problem: 'busy', code: null };
  }

  const recovery = await recoverAccount(getDatabase(), getAuth(), {
    username,
    code: String(form.get('code') ?? ''),
    newPassword: password,
  });

  if ('problem' in recovery) {
    return { username, problem: recovery.problem, code: null };
  }

  try {
    await getAuth().api.signInUsername({ body: { username, password }, headers: await headers() });
  } catch (error) {
    console.error('The recovered account could not be signed in', error);
  }

  return { username, problem: null, code: recovery.code };
}
