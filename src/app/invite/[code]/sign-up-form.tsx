'use client';

import { useActionState } from 'react';

import type { SignUpProblem } from '@/auth/sign-up.service';
import { FormError, SubmitButton, TextField } from '@/components/form';

import { signUp } from './actions';

const MESSAGES: Record<SignUpProblem, string> = {
  invalidInvitation: 'This invitation has expired or has already been used.',
  usernameTaken: 'That username is already taken.',
  invalidUsername: 'Use 3 to 20 letters, digits or underscores for the username.',
  invalidPassword: 'The password needs between 8 and 128 characters.',
};

export function SignUpForm({ code }: { code: string }) {
  const [state, action, isPending] = useActionState(signUp.bind(null, code), {
    username: '',
    problem: null,
  });

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label="Username"
        hint="3 to 20 letters, digits or underscores"
        name="username"
        defaultValue={state.username}
        autoComplete="username"
        autoCapitalize="none"
        minLength={3}
        maxLength={20}
        pattern="[A-Za-z0-9_]+"
        required
      />
      <TextField
        label="Password"
        hint="At least 8 characters"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      <FormError>{state.problem && MESSAGES[state.problem]}</FormError>
      <SubmitButton isPending={isPending}>Create account</SubmitButton>
    </form>
  );
}
