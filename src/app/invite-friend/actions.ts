'use server';

import { createFriendInvitation } from '@/auth/invitations.service';
import { requireMember } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { requireEnv } from '@/env';

export async function inviteFriend(): Promise<string | null> {
  const user = await requireMember();
  const code = await createFriendInvitation(getDatabase(), user.id);

  return code ? `${requireEnv('APP_URL')}/invite/${code}` : null;
}
