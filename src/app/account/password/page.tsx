import type { Metadata } from 'next';

import { requireMember } from '@/auth/session';
import { PageHeader } from '@/components/page-header';
import { getTexts } from '@/i18n/server';

import { PasswordForm } from './password-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).account.changePassword };
}

export default async function PasswordPage() {
  await requireMember();

  const texts = (await getTexts()).account;

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <PageHeader title={texts.changePassword} backTo="/account" backLabel={texts.title} />
      <PasswordForm />
    </main>
  );
}
