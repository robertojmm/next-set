import type { Metadata } from 'next';

import { findRecoveryCodeDate } from '@/auth/recovery.service';
import { requireMember } from '@/auth/session';
import { LocalDate } from '@/components/local-date';
import { getDatabase } from '@/database/connection';
import { getTexts } from '@/i18n/server';

import { NewCode } from './new-code';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).recovery.code };
}

export default async function RecoveryCodePage() {
  const user = await requireMember();
  const texts = (await getTexts()).recovery;
  const createdAt = await findRecoveryCodeDate(getDatabase(), user.id);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">{texts.code}</h1>
      <p className="text-neutral-300">{texts.why}</p>
      {createdAt && (
        <p className="text-neutral-400 text-sm">
          {texts.haveCodeSince} <LocalDate value={createdAt} />. {texts.newReplacesIt}
        </p>
      )}
      <NewCode username={user.displayUsername ?? user.name} hasCode={createdAt !== undefined} />
    </main>
  );
}
