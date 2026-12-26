'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { FormError, TextField } from '@/components/form';
import { useTexts } from '@/i18n/language-provider';

import { removeAccount } from '../actions';

export function DeleteForm() {
  const { account: texts, cancel, form } = useTexts();
  const problems = { ...texts.problems, invalidPassword: form.invalidPassword };
  const [problem, action, isPending] = useActionState(removeAccount, null);

  return (
    <form action={action} className="flex flex-col gap-5">
      <TextField
        label={texts.passwordToConfirm}
        name="password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        required
      />
      <FormError>{problem && problems[problem]}</FormError>
      <button
        type="submit"
        disabled={isPending}
        className="h-12 cursor-pointer rounded-xl bg-red-400 font-semibold text-neutral-950 disabled:opacity-60"
      >
        {texts.deleteForGood}
      </button>
      <Link href="/account" className="p-3 text-center text-neutral-400 text-sm">
        {cancel}
      </Link>
    </form>
  );
}
