'use client';

import { useState } from 'react';

import { useTexts } from '@/i18n/language-provider';

import { FormError } from './form';

const BUTTON =
  'h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-800';

export function RecoveryCodePanel({ code, username }: { code: string; username: string }) {
  const { copied, copy: copyLabel, recovery: texts } = useTexts();
  const [copying, setCopying] = useState<'copied' | 'failed' | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopying('copied');
    } catch {
      setCopying('failed');
    }
  }

  function download() {
    const text = texts.file(username, code, `${window.location.origin}/recover`);
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');

    link.href = url;
    link.download = texts.fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
      <p className="text-neutral-400 text-sm">{texts.shownOnce}</p>
      <output
        aria-label={texts.code}
        className="select-all rounded-lg bg-neutral-950 px-2 py-4 text-center font-bold font-mono text-xl"
      >
        {code}
      </output>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className={BUTTON}>
          {copying === 'copied' ? copied : copyLabel}
        </button>
        <button type="button" onClick={download} className={BUTTON}>
          {texts.download}
        </button>
      </div>
      <FormError>{copying === 'failed' && texts.copyFailed}</FormError>
    </section>
  );
}
