import { notFound } from 'next/navigation';
import { cache } from 'react';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { isRoutineId } from '@/routines/routine.schema';
import type { Routine } from '@/routines/routine.types';
import { getRoutine } from '@/routines/routines.service';

export const findRoutine = cache(async (id: string): Promise<Routine> => {
  const user = await requireUser();
  const routine = isRoutineId(id) ? await getRoutine(getDatabase(), user.id, id) : undefined;

  return routine ?? notFound();
});
