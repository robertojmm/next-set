'use server';

import { revalidatePath } from 'next/cache';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { discardExercise, restoreExercise } from '@/exercises/discarded.service';

export async function discard(slug: string): Promise<void> {
  const user = await requireUser();

  if (typeof slug === 'string') {
    await discardExercise(getDatabase(), user.id, slug);
  }

  revalidatePath('/', 'layout');
}

export async function restore(slug: string): Promise<void> {
  const user = await requireUser();

  if (typeof slug === 'string') {
    await restoreExercise(getDatabase(), user.id, slug);
  }

  revalidatePath('/', 'layout');
}
