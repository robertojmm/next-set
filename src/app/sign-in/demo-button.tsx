'use client';

import { useActionState } from 'react';

import { FormError } from '@/components/form';
import { startDemo } from '@/demo/actions';
import type { DemoProblem } from '@/demo/demo.service';
import { useTexts } from '@/i18n/language-provider';

export function DemoButton() {
  const texts = useTexts().signIn;
  const [problem, start, isPending] = useActionState<DemoProblem | null>(startDemo, null);

  return (
    <form action={start} className="flex flex-col gap-3">
      <button
        type="submit"
        disabled={isPending}
        className="h-12 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900 disabled:opacity-60"
      >
        {isPending ? texts.openingDemo : texts.tryDemo}
      </button>
      <FormError>{problem && texts.demoProblems[problem]}</FormError>
      <p className="text-neutral-400 text-sm">{texts.aboutDemo}</p>
    </form>
  );
}
