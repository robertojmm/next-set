import { formatTarget } from '@/exercises/format';
import { useTexts } from '@/i18n/language-provider';
import type { WorkoutExercise } from '@/workouts/workout.types';

import type { SetRow } from './set-rows';

export function ExerciseList({
  exercises,
  discarded,
  rowsOf,
  onOpen,
}: {
  exercises: WorkoutExercise[];
  discarded: string[];
  rowsOf: (exercise: WorkoutExercise) => SetRow[];
  onOpen: (exercise: WorkoutExercise) => void;
}) {
  const texts = useTexts().discarded;

  return (
    <ul className="flex flex-col gap-3">
      {exercises.map(exercise => {
        const rows = rowsOf(exercise);
        const doneCount = rows.filter(({ status }) => status === 'done').length;

        return (
          <li key={exercise.id}>
            <button
              type="button"
              onClick={() => onOpen(exercise)}
              className="flex w-full cursor-pointer items-center gap-4 rounded-xl bg-neutral-900 p-4 text-left hover:bg-neutral-800"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{exercise.name}</span>
                <span className="block text-neutral-400 text-sm">
                  {exercise.sets} × {formatTarget(exercise)}
                </span>
                {discarded.includes(exercise.slug) && (
                  <span className="block text-amber-400 text-sm">{texts.mark}</span>
                )}
              </span>
              <Progress
                doneCount={doneCount}
                count={rows.length}
                hasFailed={rows.some(({ status }) => status === 'failed')}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Progress({
  doneCount,
  count,
  hasFailed,
}: {
  doneCount: number;
  count: number;
  hasFailed: boolean;
}) {
  const texts = useTexts().workouts;

  if (hasFailed) {
    return <span className="font-semibold text-red-400 text-sm">{texts.notSaved}</span>;
  }

  const color =
    doneCount === count
      ? 'bg-lime-400 text-neutral-950'
      : doneCount > 0
        ? 'bg-neutral-800 text-lime-400'
        : 'bg-neutral-800 text-neutral-400';

  return (
    <span className={`rounded-full px-3 py-1 font-semibold text-sm tabular-nums ${color}`}>
      {doneCount === count && '✓ '}
      {doneCount}/{count}
    </span>
  );
}
