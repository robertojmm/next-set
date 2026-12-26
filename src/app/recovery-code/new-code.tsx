'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form';
import { RecoveryCodePanel } from '@/components/recovery-code-panel';

import { newRecoveryCode } from './actions';

const MAIN_BUTTON =
  'flex h-12 cursor-pointer items-center justify-center rounded-xl bg-lime-400 font-semibold text-neutral-950 disabled:opacity-60';

export function NewCode({ username, hasCode }: { username: string; hasCode: boolean }) {
  const [code, setCode] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  function create() {
    setHasFailed(false);
    startTransition(async () => {
      try {
        setCode(await newRecoveryCode());
      } catch {
        setHasFailed(true);
      }
    });
  }

  if (code) {
    return (
      <>
        <RecoveryCodePanel code={code} username={username} />
        <Link href="/" className={MAIN_BUTTON}>
          I have saved it
        </Link>
      </>
    );
  }

  return (
    <>
      <button type="button" onClick={create} disabled={isPending} className={MAIN_BUTTON}>
        {hasCode ? 'Replace my code' : 'Get my code'}
      </button>
      <FormError>{hasFailed && 'The code could not be created. Try again.'}</FormError>
      <Link href="/" className="p-2 text-center text-neutral-400 text-sm">
        {hasCode ? 'Back' : 'Not now'}
      </Link>
    </>
  );
}
