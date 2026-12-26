'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { readSet } from '@/workouts/set.schema';
import type { SetInput, Workout, WorkoutExercise } from '@/workouts/workout.types';

import { clearSet, storeSet } from '../actions';
import {
  type RowsByExercise,
  raiseRows,
  restoreRows,
  type SetRow,
  suggestRow,
  toRows,
  unsavedRows,
} from './set-rows';

const STORAGE_KEY = 'open-workout';

export function useSetRows(workout: Workout) {
  const [changed, setChanged] = useState<RowsByExercise>({});
  const [isRestored, setIsRestored] = useState(false);

  const rowsOf = (exercise: WorkoutExercise) => changed[exercise.id] ?? toRows(exercise);

  function changeRows(exercise: WorkoutExercise, change: (rows: SetRow[]) => SetRow[]) {
    setChanged(current => ({
      ...current,
      [exercise.id]: change(current[exercise.id] ?? toRows(exercise)),
    }));
  }

  function changeRow(exercise: WorkoutExercise, position: number, changes: Partial<SetRow>) {
    changeRows(exercise, rows =>
      rows.map((row, index) => (index === position ? { ...row, ...changes } : row)),
    );
  }

  async function save(exercise: WorkoutExercise, set: SetInput) {
    const { position } = set;

    changeRow(exercise, position, { status: 'saving' });
    const isSaved = await storeSet(exercise.id, set).catch(() => false);
    changeRow(exercise, position, { status: isSaved ? 'done' : 'failed' });
  }

  async function undo(exercise: WorkoutExercise, position: number) {
    changeRow(exercise, position, { status: 'saving' });
    const isCleared = await clearSet(exercise.id, position).catch(() => false);
    changeRow(exercise, position, { status: isCleared ? 'todo' : 'done' });
  }

  function addRow(exercise: WorkoutExercise) {
    changeRows(exercise, rows => {
      const last = rows.at(-1);

      return [
        ...rows,
        last
          ? { ...last, position: rows.length, status: 'todo' }
          : suggestRow(exercise.previous, rows.length),
      ];
    });
  }

  function raise(exercise: WorkoutExercise, stepKg: number) {
    changeRows(exercise, rows => raiseRows(rows, exercise, stepKg));
  }

  function forgetRows(exercise: WorkoutExercise) {
    setChanged(({ [exercise.id]: _, ...others }) => others);
  }

  function retry() {
    for (const exercise of workout.exercises) {
      for (const [position, row] of rowsOf(exercise).entries()) {
        const set = readSet(position, row.weight, row.amount);

        if (row.status === 'failed' && set) {
          save(exercise, set);
        }
      }
    }
  }

  const restore = useEffectEvent(() => {
    const stored = readStored(workout.id);

    setChanged(
      Object.fromEntries(
        workout.exercises
          .filter(({ id }) => stored[id])
          .map(exercise => [exercise.id, restoreRows(toRows(exercise), stored[exercise.id])]),
      ),
    );
    setIsRestored(true);
  });
  const retryWhenOnline = useEffectEvent(retry);

  useEffect(() => {
    const onOnline = () => retryWhenOnline();

    restore();
    window.addEventListener('online', onOnline);

    return () => window.removeEventListener('online', onOnline);
  }, []);

  useEffect(() => {
    if (isRestored) {
      writeStored(workout.id, unsavedRows(changed));
    }
  }, [isRestored, workout.id, changed]);

  const all = workout.exercises.flatMap(rowsOf);

  return {
    rowsOf,
    changeRow,
    save,
    undo,
    addRow,
    raise,
    forgetRows,
    retry,
    doneCount: all.filter(({ status }) => status === 'done').length,
    failedCount: all.filter(({ status }) => status === 'failed').length,
    isSaving: all.some(({ status }) => status === 'saving'),
  };
}

function readStored(workoutId: string): RowsByExercise {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');

    return stored.workoutId === workoutId ? stored.rows : {};
  } catch {
    return {};
  }
}

function writeStored(workoutId: string, rows: RowsByExercise): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ workoutId, rows }));
  } catch {}
}
