'use client';

import { type FormEvent, useState } from 'react';

import { FormError, SubmitButton } from '@/components/form';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { useTexts } from '@/i18n/language-provider';
import { readRoutine } from '@/routines/read-routine';
import type { RoutineInput } from '@/routines/routine.types';

import { RoutineEditor } from '../routine-editor';
import { PromptBuilder } from './prompt-builder';

export function RoutineImport({
  exercises,
  discarded,
}: {
  exercises: ExerciseSummary[];
  discarded: string[];
}) {
  const { routineProblems, trainer: texts } = useTexts();
  const [answer, setAnswer] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [routine, setRoutine] = useState<RoutineInput | null>(null);

  function read(event: FormEvent) {
    event.preventDefault();
    const result = readRoutine(answer, new Set(exercises.map(({ slug }) => slug)), routineProblems);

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
        <p className="text-neutral-400">{texts.notSavedYet}</p>
        <RoutineEditor
          routineId={null}
          initial={routine}
          exercises={exercises}
          discarded={discarded}
        />
        <button
          type="button"
          onClick={() => setRoutine(null)}
          className="cursor-pointer p-3 text-neutral-400"
        >
          {texts.pasteAnother}
        </button>
      </>
    );
  }

  return (
    <>
      <PromptBuilder exercises={exercises.filter(({ slug }) => !discarded.includes(slug))} />
      <form onSubmit={read} className="flex flex-col gap-4">
        <h2 className="font-semibold text-xl">{texts.pasteTitle}</h2>
        <p className="text-neutral-400">{texts.pasteExplanation}</p>
        <textarea
          value={answer}
          onChange={event => setAnswer(event.target.value)}
          aria-label={texts.answer}
          rows={6}
          required
          spellCheck={false}
          className="rounded-xl bg-neutral-900 p-4 font-mono text-sm"
        />
        <FormError>{problem}</FormError>
        <SubmitButton isPending={false}>{texts.review}</SubmitButton>
      </form>
    </>
  );
}
