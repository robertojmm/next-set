'use server';

import { createRecoveryCode } from '@/auth/recovery.service';
import { requireMember } from '@/auth/session';
import { getDatabase } from '@/database/connection';

export async function newRecoveryCode(): Promise<string> {
  const user = await requireMember();

  return createRecoveryCode(getDatabase(), user.id);
}
