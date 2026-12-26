'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { parseRoutine } from '@/routines/routine.schema';
import { UnknownExerciseError } from '@/routines/routine.types';
import { createRoutine, deleteRoutine, updateRoutine } from '@/routines/routines.service';
import { isUuid } from '@/uuid';

export type SaveResult = { id: string } | { problem: string };

export async function saveRoutine(routineId: string | null, value: unknown): Promise<SaveResult> {
  const user = await requireUser();
  const parsed = parseRoutine(value);

  if ('problem' in parsed) {
    return parsed;
  }

  try {
    const id = await store(user.id, routineId, parsed.input);

    if (!id) {
      return { problem: 'This routine no longer exists' };
    }

    revalidatePath('/routines', 'layout');

    return { id };
  } catch (error) {
    if (error instanceof UnknownExerciseError) {
      return { problem: error.message };
    }
    throw error;
  }
}

export async function removeRoutine(routineId: string): Promise<void> {
  const user = await requireUser();

  if (isUuid(routineId)) {
    await deleteRoutine(getDatabase(), user.id, routineId);
  }

  revalidatePath('/routines', 'layout');
  redirect('/routines');
}

async function store(
  userId: string,
  routineId: string | null,
  input: Parameters<typeof createRoutine>[2],
): Promise<string | null> {
  if (routineId === null) {
    return createRoutine(getDatabase(), userId, input);
  }

  const isUpdated =
    isUuid(routineId) && (await updateRoutine(getDatabase(), userId, routineId, input));

  return isUpdated ? routineId : null;
}
