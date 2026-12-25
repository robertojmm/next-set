'use client';

import { type FormEvent, useState } from 'react';

import { FormError, SubmitButton } from '@/components/form';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { readRoutine } from '@/routines/read-routine';
import type { RoutineInput } from '@/routines/routine.types';

import { RoutineEditor } from '../routine-editor';
import { PromptBuilder } from './prompt-builder';

export function RoutineImport({ exercises }: { exercises: ExerciseSummary[] }) {
  const [answer, setAnswer] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [routine, setRoutine] = useState<RoutineInput | null>(null);

  function read(event: FormEvent) {
    event.preventDefault();
    const result = readRoutine(answer, new Set(exercises.map(({ slug }) => slug)));

    if ('problem' in result) {
      setProblem(result.problem);
    } else {
      setProblem(null);
      setRoutine(result.input);
    }
  }

  if (routine) {
    return (
      <>
        <p className="text-neutral-400">
          Nothing is saved yet. Check the routine, and change whatever you like.
        </p>
        <RoutineEditor routineId={null} initial={routine} exercises={exercises} />
        <button
          type="button"
          onClick={() => setRoutine(null)}
          className="cursor-pointer p-3 text-neutral-400"
        >
          Paste another answer
        </button>
      </>
    );
  }

  return (
    <>
      <PromptBuilder exercises={exercises} />
      <form onSubmit={read} className="flex flex-col gap-4">
        <h2 className="font-semibold text-xl">Paste the answer</h2>
        <p className="text-neutral-400">
          Send the prompt to ChatGPT, Claude or any other AI, and paste here all it answers.
        </p>
        <textarea
          value={answer}
          onChange={event => setAnswer(event.target.value)}
          aria-label="Answer of the AI"
          rows={6}
          required
          spellCheck={false}
          className="rounded-xl bg-neutral-900 p-4 font-mono text-sm"
        />
        <FormError>{problem}</FormError>
        <SubmitButton isPending={false}>Review routine</SubmitButton>
      </form>
    </>
  );
}
