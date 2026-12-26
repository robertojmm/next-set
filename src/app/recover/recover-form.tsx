'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { FormError, SubmitButton, TextField } from '@/components/form';
import { RecoveryCodePanel } from '@/components/recovery-code-panel';
import { useTexts } from '@/i18n/language-provider';

import { type RecoverState, recover } from './actions';

export function RecoverForm() {
  const { back, form, recovery: texts } = useTexts();
  const problems = {
    refused: texts.refused,
    busy: texts.busy,
    invalidPassword: form.invalidPassword,
  };
  const [{ username, problem, code }, action, isPending] = useActionState<RecoverState, FormData>(
    recover,
    { username: '', problem: null, code: null },
  );

  if (code) {
    return (
      <>
        <h1 className="font-bold text-3xl">{texts.doneTitle}</h1>
        <p className="text-neutral-300">{texts.doneExplanation}</p>
        <RecoveryCodePanel code={code} username={username} />
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded-xl bg-lime-400 font-semibold text-neutral-950"
        >
          {texts.saved}
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="font-bold text-3xl">{texts.title}</h1>
      <form action={action} className="flex flex-col gap-5">
        <TextField
          label={form.username}
          name="username"
          defaultValue={username}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
        <TextField
          label={texts.code}
          name="code"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={64}
          required
        />
        <TextField
          label={texts.newPassword}
          hint={texts.newPasswordHint}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
        <FormError>{problem && problems[problem]}</FormError>
        <SubmitButton isPending={isPending}>{texts.submit}</SubmitButton>
      </form>
      <p className="text-neutral-400 text-sm">{texts.noCodeNoWay}</p>
      <Link href="/sign-in" className="p-2 text-center text-neutral-400 text-sm">
        {back}
      </Link>
    </>
  );
}
