'use client';

import { useActionState } from 'react';

import { FormError } from '@/components/form';
import { startDemo } from '@/demo/actions';
import type { DemoProblem } from '@/demo/demo.service';

const PROBLEMS: Record<DemoProblem, string> = {
  busy: 'You have opened several demos in a row. Try again in an hour.',
  full: 'Too many demos are open right now. Try again later.',
};

export function DemoButton() {
  const [problem, start, isPending] = useActionState<DemoProblem | null>(startDemo, null);

  return (
    <form action={start} className="flex flex-col gap-3">
      <button
        type="submit"
        disabled={isPending}
        className="h-12 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900 disabled:opacity-60"
      >
        {isPending ? 'Getting your demo ready…' : 'Try the demo'}
      </button>
      <FormError>{problem && PROBLEMS[problem]}</FormError>
      <p className="text-neutral-400 text-sm">
        No sign-up: made-up workouts to play with, deleted after 24 hours. New accounts need an
        invitation link.
      </p>
    </form>
  );
}
