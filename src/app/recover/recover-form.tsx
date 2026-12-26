'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { FormError, SubmitButton, TextField } from '@/components/form';
import { RecoveryCodePanel } from '@/components/recovery-code-panel';

import { type RecoverState, recover } from './actions';

const MESSAGES: Record<NonNullable<RecoverState['problem']>, string> = {
  refused: 'That username and that code do not go together.',
  invalidPassword: 'The password needs between 8 and 128 characters.',
  busy: 'Too many attempts. Wait 15 minutes and try again.',
};

export function RecoverForm() {
  const [{ username, problem, code }, action, isPending] = useActionState<RecoverState, FormData>(
    recover,
    { username: '', problem: null, code: null },
  );

  if (code) {
    return (
      <>
        <h1 className="font-bold text-3xl">You have a new password</h1>
        <p className="text-neutral-300">
          The code you used no longer works. Keep this new one, in case it happens again.
        </p>
        <RecoveryCodePanel code={code} username={username} />
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded-xl bg-lime-400 font-semibold text-neutral-950"
        >
          I have saved it
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="font-bold text-3xl">Recover your account</h1>
      <form action={action} className="flex flex-col gap-5">
        <TextField
          label="Username"
          name="username"
          defaultValue={username}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
        <TextField
          label="Recovery code"
          name="code"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={64}
          required
        />
        <TextField
          label="New password"
          hint="At least 8 characters. It signs you out everywhere else."
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
        <FormError>{problem && MESSAGES[problem]}</FormError>
        <SubmitButton isPending={isPending}>Set the new password</SubmitButton>
      </form>
      <p className="text-neutral-400 text-sm">
        Without the code there is no way to recover the account: it has no email.
      </p>
      <Link href="/sign-in" className="p-2 text-center text-neutral-400 text-sm">
        Back
      </Link>
    </>
  );
}
