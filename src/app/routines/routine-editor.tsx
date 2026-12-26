'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState, useTransition } from 'react';

import { FormError, SubmitButton, TextField } from '@/components/form';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { useTexts } from '@/i18n/language-provider';
import type { RoutineInput } from '@/routines/routine.types';

import { saveRoutine } from './actions';
import { DayEditor } from './day-editor';
import {
  moveItem,
  newDay,
  removeItem,
  replaceItem,
  toEditorDays,
  toRoutineInput,
} from './editor-state';

export function RoutineEditor({
  routineId,
  initial,
  exercises,
  discarded,
}: {
  routineId: string | null;
  initial: RoutineInput;
  exercises: ExerciseSummary[];
  discarded: string[];
}) {
  const { dayName, editor: texts } = useTexts();
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [days, setDays] = useState(() => toEditorDays(initial.days));
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save(event: FormEvent) {
    event.preventDefault();
    setProblem(null);

    startTransition(async () => {
      const result = await saveRoutine(routineId, toRoutineInput(name, days)).catch(() => ({
        problem: texts.saveFailed,
      }));

      if ('problem' in result) {
        setProblem(result.problem);
      } else {
        router.push(`/routines/${result.id}`);
      }
    });
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <TextField
        label={texts.name}
        value={name}
        onChange={event => setName(event.target.value)}
        placeholder={texts.namePlaceholder}
        maxLength={60}
        required
      />

      {days.map((day, index) => (
        <DayEditor
          key={day.key}
          day={day}
          exercises={exercises}
          discarded={discarded}
          onChange={changed => setDays(replaceItem(days, changed))}
          onRemove={() => setDays(removeItem(days, day.key))}
          onMoveUp={index > 0 ? () => setDays(moveItem(days, index, index - 1)) : undefined}
          onMoveDown={
            index < days.length - 1 ? () => setDays(moveItem(days, index, index + 1)) : undefined
          }
        />
      ))}

      <button
        type="button"
        onClick={() => setDays([...days, newDay(days.length, dayName)])}
        className="h-12 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900"
      >
        {texts.addDay}
      </button>

      <FormError>{problem}</FormError>
      <SubmitButton isPending={isPending}>{texts.save}</SubmitButton>
    </form>
  );
}
