import type { Metadata } from 'next';

import { requireMember } from '@/auth/session';
import { PageHeader } from '@/components/page-header';
import { getTexts } from '@/i18n/server';

import { DownloadLinks } from '../download-links';
import { DeleteForm } from './delete-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).account.delete };
}

export default async function DeleteAccountPage() {
  await requireMember();

  const { account: texts, download } = await getTexts();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.delete} backTo="/account" backLabel={texts.title} />
      <p className="text-neutral-300">{texts.deleteWarning}</p>
      <section className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
        <h2 className="font-semibold">{download.beforeDeleting}</h2>
        <p className="text-neutral-400 text-sm">{download.first}</p>
        <DownloadLinks />
      </section>
      <DeleteForm />
    </main>
  );
}
