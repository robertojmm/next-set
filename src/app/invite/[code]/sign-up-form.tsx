'use client';

import { useActionState } from 'react';

import { FormError, SubmitButton, TextField } from '@/components/form';
import { useTexts } from '@/i18n/language-provider';

import { signUp } from './actions';

export function SignUpForm({ code }: { code: string }) {
  const { form, signUp: texts } = useTexts();
  const problems = { ...texts.problems, invalidPassword: form.invalidPassword };
  const [state, action, isPending] = useActionState(signUp.bind(null, code), {
    username: '',
    problem: null,
  });

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label={form.username}
        hint={form.usernameHint}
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
        label={form.password}
        hint={form.passwordHint}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      <FormError>{state.problem && problems[state.problem]}</FormError>
      <SubmitButton isPending={isPending}>{texts.submit}</SubmitButton>
    </form>
  );
}
