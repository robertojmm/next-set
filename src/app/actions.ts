'use server';

import { createFriendInvitation } from '@/auth/invitations.service';
import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { requireEnv } from '@/env';

export async function inviteFriend(): Promise<string | null> {
  const user = await requireUser();
  const code = await createFriendInvitation(getDatabase(), user.id);

  return code ? `${requireEnv('APP_URL')}/invite/${code}` : null;
}
