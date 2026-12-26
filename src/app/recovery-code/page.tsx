import type { Metadata } from 'next';

import { findRecoveryCodeDate } from '@/auth/recovery.service';
import { requireMember } from '@/auth/session';
import { LocalDate } from '@/components/local-date';
import { getDatabase } from '@/database/connection';

import { NewCode } from './new-code';

export const metadata: Metadata = { title: 'Recovery code' };

export default async function RecoveryCodePage() {
  const user = await requireMember();
  const createdAt = await findRecoveryCodeDate(getDatabase(), user.id);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">Recovery code</h1>
      <p className="text-neutral-300">
        Your account has no email, so this code is the only way to set a new password if you forget
        yours. Keep it somewhere safe.
      </p>
      {createdAt && (
        <p className="text-neutral-400 text-sm">
          You have a code since <LocalDate value={createdAt} />. A new one replaces it.
        </p>
      )}
      <NewCode username={user.displayUsername ?? user.name} hasCode={createdAt !== undefined} />
    </main>
  );
}
