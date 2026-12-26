import type { Metadata } from 'next';

import { requireMember } from '@/auth/session';
import { PageHeader } from '@/components/page-header';
import { getTexts } from '@/i18n/server';

import { DeleteForm } from './delete-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).account.delete };
}

export default async function DeleteAccountPage() {
  await requireMember();

  const texts = (await getTexts()).account;

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.delete} backTo="/account" backLabel={texts.title} />
      <p className="text-neutral-300">{texts.deleteWarning}</p>
      <DeleteForm />
    </main>
  );
}
