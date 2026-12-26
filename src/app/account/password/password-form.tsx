'use client';

import { useActionState } from 'react';

import { FormError, SubmitButton, TextField } from '@/components/form';
import { useTexts } from '@/i18n/language-provider';

import { savePassword } from '../actions';

export function PasswordForm() {
  const { account: texts, form } = useTexts();
  const problems = { ...texts.problems, invalidPassword: form.invalidPassword };
  const [problem, action, isPending] = useActionState(savePassword, null);

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label={texts.currentPassword}
        name="current"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        required
      />
      <TextField
        label={texts.newPassword}
        hint={texts.newPasswordHint}
        name="new"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      <FormError>{problem && problems[problem]}</FormError>
      <SubmitButton isPending={isPending}>{texts.savePassword}</SubmitButton>
      <p className="text-neutral-400 text-sm">{texts.forgotCurrent}</p>
    </form>
  );
}
