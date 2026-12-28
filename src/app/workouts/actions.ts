'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { saveTrainingWeek } from '@/training/training-week.service';
import { parseWeekdays } from '@/training/weekday';
import { isUuid } from '@/uuid';
import { parseSet } from '@/workouts/set.schema';
import {
  addExercise,
  deleteWorkout,
  finishWorkout,
  moveWorkout,
  removeExercise,
  removeSet,
  saveSet,
  startFreeWorkout,
  startRoutineDay,
  swapExercise,
} from '@/workouts/workouts.service';

const CLOCK_MARGIN_MS = 5 * 60 * 1000;

export async function startDay(routineId: string, position: number): Promise<void> {
  const user = await requireUser();
  const id =
    isUuid(routineId) && Number.isInteger(position)
      ? await startRoutineDay(getDatabase(), user.id, routineId, position)
      : undefined;

  redirect(id ? `/workouts/${id}` : '/routines');
}

export async function startFree(): Promise<void> {
  const user = await requireUser();
  const id = await startFreeWorkout(getDatabase(), user.id);

  redirect(id ? `/workouts/${id}` : '/');
}

export async function storeSet(workoutExerciseId: string, value: unknown): Promise<boolean> {
  const user = await requireUser();
  const set = parseSet(value);
  const isSaved =
    isUuid(workoutExerciseId) &&
    set !== undefined &&
    (await saveSet(getDatabase(), user.id, workoutExerciseId, set));

  refresh();

  return isSaved;
}

export async function clearSet(workoutExerciseId: string, position: number): Promise<boolean> {
  const user = await requireUser();
  const isRemoved =
    isUuid(workoutExerciseId) &&
    Number.isInteger(position) &&
    (await removeSet(getDatabase(), user.id, workoutExerciseId, position));

  refresh();

  return isRemoved;
}

export async function includeExercise(workoutId: string, slug: string): Promise<boolean> {
  const user = await requireUser();
  const isAdded =
    isUuid(workoutId) &&
    typeof slug === 'string' &&
    (await addExercise(getDatabase(), user.id, workoutId, slug));

  revalidatePath(`/workouts/${workoutId}`);

  return isAdded;
}

export async function changeExercise(
  workoutId: string,
  workoutExerciseId: string,
  slug: string,
): Promise<boolean> {
  const user = await requireUser();
  const isSwapped =
    isUuid(workoutExerciseId) &&
    typeof slug === 'string' &&
    (await swapExercise(getDatabase(), user.id, workoutExerciseId, slug));

  revalidatePath(`/workouts/${workoutId}`);

  return isSwapped;
}

export async function dropExercise(workoutId: string, workoutExerciseId: string): Promise<boolean> {
  const user = await requireUser();
  const isRemoved =
    isUuid(workoutExerciseId) && (await removeExercise(getDatabase(), user.id, workoutExerciseId));

  revalidatePath(`/workouts/${workoutId}`);

  return isRemoved;
}

export async function finish(workoutId: string): Promise<boolean> {
  const user = await requireUser();
  const isFinished = isUuid(workoutId) && (await finishWorkout(getDatabase(), user.id, workoutId));

  revalidatePath('/', 'layout');

  return isFinished;
}

export async function changeDate(workoutId: string, startedAt: Date): Promise<boolean> {
  const user = await requireUser();
  const isMoved =
    isUuid(workoutId) &&
    startedAt instanceof Date &&
    startedAt.getTime() <= Date.now() + CLOCK_MARGIN_MS &&
    (await moveWorkout(getDatabase(), user.id, workoutId, startedAt));

  revalidatePath('/', 'layout');

  return isMoved;
}

export async function removeWorkout(workoutId: string): Promise<void> {
  const user = await requireUser();

  if (isUuid(workoutId)) {
    await deleteWorkout(getDatabase(), user.id, workoutId);
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function chooseTrainingDays(value: unknown): Promise<boolean> {
  const user = await requireUser();
  const weekdays = parseWeekdays(value);

  if (!weekdays) {
    return false;
  }

  await saveTrainingWeek(getDatabase(), user.id, weekdays);
  revalidatePath('/', 'layout');

  return true;
}
