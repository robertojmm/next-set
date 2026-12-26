'use client';

import { useState } from 'react';

import { FormError } from './form';

const BUTTON =
  'h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-800';

export function RecoveryCodePanel({ code, username }: { code: string; username: string }) {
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
    const text = `Next Set recovery code\n\nUsername: ${username}\nCode: ${code}\n\nIt works once, to set a new password at ${window.location.origin}/recover\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');

    link.href = url;
    link.download = 'next-set-recovery-code.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
      <p className="text-neutral-400 text-sm">You will not see this code again.</p>
      <output
        aria-label="Recovery code"
        className="select-all rounded-lg bg-neutral-950 px-2 py-4 text-center font-bold font-mono text-xl"
      >
        {code}
      </output>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className={BUTTON}>
          {copying === 'copied' ? 'Copied' : 'Copy'}
        </button>
        <button type="button" onClick={download} className={BUTTON}>
          Download
        </button>
      </div>
      <FormError>
        {copying === 'failed' && 'It could not be copied. Select the code and copy it by hand.'}
      </FormError>
    </section>
  );
}
