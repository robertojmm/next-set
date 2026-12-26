import type { Metadata } from 'next';

import { requireMember } from '@/auth/session';
import { PageHeader } from '@/components/page-header';
import { getTexts } from '@/i18n/server';

import { InviteFriend } from './invite-friend';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).invite.button };
}

export default async function InviteFriendPage() {
  await requireMember();

  const texts = await getTexts();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.invite.button} backTo="/more" backLabel={texts.more.title} />
      <InviteFriend />
    </main>
  );
}
