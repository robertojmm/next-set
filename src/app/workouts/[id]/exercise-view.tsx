import Link from 'next/link';

import { ExerciseSelect } from '@/components/exercise-select';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { formatSet, formatTarget } from '@/exercises/format';
import { useTexts } from '@/i18n/language-provider';
import { suggestRaise } from '@/workouts/raise';
import type { WorkoutExercise } from '@/workouts/workout.types';

import { raiseRows, type SetRow } from './set-rows';

export function ExerciseView({
  exercise,
  rows,
  isDiscarded,
  alternatives,
  workoutName,
  onChange,
  onToggle,
  onAddRow,
  onRaise,
  onSwap,
  onRemove,
  onClose,
}: {
  exercise: WorkoutExercise;
  rows: SetRow[];
  isDiscarded: boolean;
  alternatives: ExerciseSummary[];
  workoutName: string;
  onChange: (position: number, changes: Partial<SetRow>) => void;
  onToggle: (row: SetRow) => void;
  onAddRow: () => void;
  onRaise: (stepKg: number) => void;
  onSwap: (slug: string) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const texts = useTexts();
  const { name, slug, measure, sets, restSeconds, previous } = exercise;
  const next = rows.find(({ status }) => status === 'todo');
  const isUntouched = rows.every(({ status }) => status === 'todo');
  const stepKg = isUntouched ? suggestRaise(exercise) : null;
  const isRaised =
    stepKg !== null && raiseRows(rows, exercise, stepKg)[0]?.weight === rows[0]?.weight;
  const isComplete = rows.every(({ status }) => status === 'done');

  return (
    <>
      <header className="flex flex-col gap-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer self-start py-2 text-neutral-400 text-sm"
        >
          ← {workoutName}
        </button>
        <h1 className="break-words font-bold text-3xl">{name}</h1>
        <p className="text-neutral-400">
          {sets} × {formatTarget(exercise)} · {texts.rest(restSeconds)}
        </p>
        {isDiscarded && <p className="text-amber-400 text-sm">{texts.discarded.mark}</p>}
        <Link href={`/exercises/${slug}`} className="self-start py-2 text-lime-400 text-sm">
          {texts.exercises.howTo}
        </Link>
      </header>

      {previous.length > 0 && (
        <p className="rounded-xl bg-neutral-900 p-4 text-neutral-300 text-sm">
          {texts.workouts.lastTime} {previous.map(set => formatSet(set, measure)).join(', ')}
        </p>
      )}

      {stepKg !== null && !isRaised && (
        <div className="flex items-center gap-3 rounded-xl border border-lime-400 p-4 text-sm">
          <p className="flex-1">{texts.workouts.raiseReason[measure](exercise.maxTarget)}</p>
          <button
            type="button"
            onClick={() => onRaise(stepKg)}
            className="h-11 shrink-0 cursor-pointer rounded-lg bg-lime-400 px-4 font-semibold text-neutral-950"
          >
            {texts.workouts.raise(stepKg)}
          </button>
        </div>
      )}

      <div className="grid grid-cols-[1.5rem_1fr_1fr_4rem] items-center gap-3">
        <span />
        <span className="text-neutral-400 text-sm">kg</span>
        <span className="text-neutral-400 text-sm">
          {measure === 'time' ? texts.workouts.seconds : texts.workouts.reps}
        </span>
        <span />
        {rows.map(row => (
          <SetFields
            key={row.position}
            number={row.position + 1}
            name={name}
            measure={measure}
            row={row}
            isNext={row === next}
            onChange={changes => onChange(row.position, changes)}
            onToggle={() => onToggle(row)}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onAddRow}
        className="cursor-pointer self-start py-2 text-lime-400"
      >
        {texts.workouts.addSet}
      </button>

      {isComplete && (
        <button
          type="button"
          onClick={onClose}
          className="h-14 cursor-pointer rounded-xl bg-lime-400 font-semibold text-neutral-950"
        >
          {texts.workouts.chooseAnother}
        </button>
      )}

      {isUntouched && (
        <ExerciseSelect
          label={texts.discarded.swapLabel(name)}
          placeholder={texts.workouts.swap}
          exercises={alternatives}
          onSelect={onSwap}
        />
      )}

      <button type="button" onClick={onRemove} className="cursor-pointer p-3 text-red-400">
        {texts.workouts.removeExercise}
      </button>
    </>
  );
}

function SetFields({
  number,
  name,
  measure,
  row,
  isNext,
  onChange,
  onToggle,
}: {
  number: number;
  name: string;
  measure: WorkoutExercise['measure'];
  row: SetRow;
  isNext: boolean;
  onChange: (changes: Partial<SetRow>) => void;
  onToggle: () => void;
}) {
  const texts = useTexts().workouts;
  const amountLabel = measure === 'time' ? texts.secondsOfSet : texts.repsOfSet;
  const isDone = row.status === 'done';
  const isLocked = isDone || row.status === 'saving';
  const field = 'h-14 w-full rounded-xl bg-neutral-900 px-4 text-xl disabled:opacity-60';

  return (
    <>
      <span className={isNext ? 'font-bold text-lime-400' : 'text-neutral-400'}>{number}</span>
      <input
        value={row.weight}
        onChange={event => onChange({ weight: event.target.value })}
        disabled={isLocked}
        inputMode="decimal"
        placeholder="–"
        aria-label={texts.weightOfSet(number, name)}
        className={field}
      />
      <input
        value={row.amount}
        onChange={event => onChange({ amount: event.target.value })}
        disabled={isLocked}
        inputMode="numeric"
        aria-label={amountLabel(number, name)}
        className={field}
      />
      <button
        type="button"
        onClick={onToggle}
        disabled={row.status === 'saving'}
        aria-pressed={isDone}
        aria-label={texts.setDone(number, name)}
        className={`h-14 cursor-pointer rounded-xl font-bold text-xl disabled:opacity-60 ${
          isDone ? 'bg-lime-400 text-neutral-950' : 'bg-neutral-900 text-neutral-400'
        } ${row.status === 'failed' ? 'ring-2 ring-red-400' : isNext ? 'ring-2 ring-lime-400' : ''}`}
      >
        {row.status === 'failed' ? '!' : '✓'}
      </button>
    </>
  );
}
