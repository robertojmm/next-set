import { notFound } from 'next/navigation';
import { cache } from 'react';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { getLanguage } from '@/i18n/server';
import type { Routine } from '@/routines/routine.types';
import { getRoutine } from '@/routines/routines.service';
import { isUuid } from '@/uuid';

export const findRoutine = cache(async (id: string): Promise<Routine> => {
  const user = await requireUser();
  const routine = isUuid(id)
    ? await getRoutine(getDatabase(), user.id, id, await getLanguage())
    : undefined;

  return routine ?? notFound();
});
