'use server';

import { redirect } from 'next/navigation';

import { getAuth } from '@/auth/auth';
import { type SignUpProblem, signUpWithInvitation } from '@/auth/sign-up.service';
import { getDatabase } from '@/database/connection';

export interface SignUpState {
  username: string;
  problem: SignUpProblem | null;
}

export async function signUp(
  code: string,
  _previous: SignUpState,
  form: FormData,
): Promise<SignUpState> {
  const username = String(form.get('username') ?? '');
  const password = String(form.get('password') ?? '');
  const problem = await signUpWithInvitation(getDatabase(), getAuth(), {
    code: String(code),
    username,
    password,
  });

  if (problem) {
    return { username, problem };
  }

  redirect('/recovery-code');
}
