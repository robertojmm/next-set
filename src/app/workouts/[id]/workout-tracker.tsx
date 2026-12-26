'use client';

import { useState, useTransition } from 'react';

import { ExerciseSelect } from '@/components/exercise-select';
import { FormError } from '@/components/form';
import { findAlternatives } from '@/exercises/alternatives';
import type { ExerciseSummary } from '@/exercises/exercises.service';
import { useTexts } from '@/i18n/language-provider';
import { readSet } from '@/workouts/set.schema';
import type { Workout, WorkoutExercise } from '@/workouts/workout.types';
import { getWorkoutName } from '@/workouts/workout-name';

import { changeExercise, dropExercise, finish, includeExercise } from '../actions';
import { DeleteWorkoutButton } from './delete-workout-button';
import { ExerciseList } from './exercise-list';
import { ExerciseView } from './exercise-view';
import { RestNotifications } from './rest-notifications';
import { RestTimer } from './rest-timer';
import type { SetRow } from './set-rows';
import { useOpenExercise } from './use-open-exercise';
import { useRest } from './use-rest';
import { useSetRows } from './use-set-rows';
import { WorkoutHeader } from './workout-header';

export function WorkoutTracker({
  workout,
  exercises,
  discarded,
  pushPublicKey,
}: {
  workout: Workout;
  exercises: ExerciseSummary[];
  discarded: string[];
  pushPublicKey?: string;
}) {
  const texts = useTexts();
  const sets = useSetRows(workout);
  const rest = useRest();
  const { openExercise, open, close } = useOpenExercise(workout.exercises);
  const [problem, setProblem] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function toggle(exercise: WorkoutExercise, row: SetRow) {
    const { position } = row;

    setProblem(null);

    if (row.status === 'done') {
      await sets.undo(exercise, position);
      return;
    }

    const set = readSet(position, row.weight, row.amount);

    if (!set) {
      setProblem(texts.workouts.invalidSet(position + 1, exercise.name));
      return;
    }

    const saving = sets.save(exercise, set);
    rest.changeEnd(exercise.restSeconds > 0 ? Date.now() + exercise.restSeconds * 1000 : null);
    await saving;
  }

  function run(action: () => Promise<boolean>, failure: string) {
    setProblem(null);
    startTransition(async () => {
      if (!(await action().catch(() => false))) {
        setProblem(failure);
      }
    });
  }

  function remove(exercise: WorkoutExercise) {
    const hasSets = sets.rowsOf(exercise).some(({ status }) => status !== 'todo');

    if (!hasSets || window.confirm(texts.workouts.confirmRemove(exercise.name))) {
      run(() => dropExercise(workout.id, exercise.id), texts.workouts.removeFailed);
    }
  }

  function findOthers({ slug }: WorkoutExercise) {
    return findAlternatives(slug, exercises, [
      ...discarded,
      ...workout.exercises.map(exercise => exercise.slug),
    ]);
  }

  function swap(exercise: WorkoutExercise, slug: string) {
    run(async () => {
      const isSwapped = await changeExercise(workout.id, exercise.id, slug);

      if (isSwapped) {
        sets.forgetRows(exercise);
      }

      return isSwapped;
    }, texts.workouts.swapFailed);
  }

  function finishWorkout() {
    rest.changeEnd(null);
    run(() => finish(workout.id), texts.workouts.finishFailed);
  }

  function show(exercise: WorkoutExercise) {
    setProblem(null);
    open(exercise);
  }

  function goBack() {
    setProblem(null);
    close();
  }

  return (
    <>
      {openExercise ? (
        <ExerciseView
          key={openExercise.id}
          exercise={openExercise}
          rows={sets.rowsOf(openExercise)}
          isDiscarded={discarded.includes(openExercise.slug)}
          alternatives={findOthers(openExercise)}
          workoutName={getWorkoutName(workout, texts)}
          onChange={(position, changes) => sets.changeRow(openExercise, position, changes)}
          onToggle={row => toggle(openExercise, row)}
          onAddRow={() => sets.addRow(openExercise)}
          onSwap={slug => swap(openExercise, slug)}
          onRemove={() => remove(openExercise)}
          onClose={goBack}
        />
      ) : (
        <>
          <WorkoutHeader workout={workout} />
          {workout.exercises.length === 0 && (
            <p className="text-neutral-400">{texts.workouts.addFirst}</p>
          )}
          <ExerciseList
            exercises={workout.exercises}
            discarded={discarded}
            rowsOf={sets.rowsOf}
            onOpen={show}
          />
          <ExerciseSelect
            label={texts.workouts.addExercise}
            exercises={exercises.filter(({ slug }) => !discarded.includes(slug))}
            onSelect={slug =>
              run(() => includeExercise(workout.id, slug), texts.workouts.addFailed)
            }
          />
        </>
      )}

      {sets.failedCount > 0 && (
        <div role="alert" className="flex items-center gap-3 rounded-xl bg-red-950 p-4 text-sm">
          <p className="flex-1">{texts.workouts.unsavedSets(sets.failedCount)}</p>
          <button
            type="button"
            onClick={sets.retry}
            className="h-11 cursor-pointer rounded-lg bg-neutral-100 px-4 font-semibold text-neutral-950"
          >
            {texts.workouts.retry}
          </button>
        </div>
      )}

      <FormError>{problem}</FormError>

      {!openExercise && (
        <>
          <button
            type="button"
            onClick={finishWorkout}
            disabled={isPending || sets.isSaving || sets.failedCount > 0 || sets.doneCount === 0}
            className="h-12 cursor-pointer rounded-xl bg-lime-400 font-semibold text-neutral-950 disabled:cursor-default disabled:opacity-40"
          >
            {texts.workouts.finish}
          </button>
          {pushPublicKey && <RestNotifications publicKey={pushPublicKey} />}
          <DeleteWorkoutButton workoutId={workout.id} isOpen />
        </>
      )}

      {rest.endsAt !== null && (
        <RestTimer key={rest.endsAt} endsAt={rest.endsAt} onChange={rest.changeEnd} />
      )}
    </>
  );
}
