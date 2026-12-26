'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form';
import { RecoveryCodePanel } from '@/components/recovery-code-panel';
import { useTexts } from '@/i18n/language-provider';

import { newRecoveryCode } from './actions';

const MAIN_BUTTON =
  'flex h-12 cursor-pointer items-center justify-center rounded-xl bg-lime-400 font-semibold text-neutral-950 disabled:opacity-60';

export function NewCode({ username, hasCode }: { username: string; hasCode: boolean }) {
  const { back, recovery: texts } = useTexts();
  const returnTo = hasCode ? '/account' : '/';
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
        <Link href={returnTo} className={MAIN_BUTTON}>
          {texts.saved}
        </Link>
      </>
    );
  }

  return (
    <>
      <button type="button" onClick={create} disabled={isPending} className={MAIN_BUTTON}>
        {hasCode ? texts.replace : texts.create}
      </button>
      <FormError>{hasFailed && texts.createFailed}</FormError>
      <Link href={returnTo} className="p-2 text-center text-neutral-400 text-sm">
        {hasCode ? back : texts.notNow}
      </Link>
    </>
  );
}
