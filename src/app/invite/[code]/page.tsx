import type { Metadata } from 'next';
import Link from 'next/link';

import { isInvitationOpen } from '@/auth/invitations.service';
import { getDatabase } from '@/database/connection';
import { LanguagePicker } from '@/i18n/language-picker';
import { getTexts } from '@/i18n/server';

import { SignUpForm } from './sign-up-form';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await getTexts()).signUp.title,
    referrer: 'no-referrer',
    robots: { index: false },
  };
}

export default async function InvitePage({ params }: PageProps<'/invite/[code]'>) {
  const { code } = await params;
  const texts = (await getTexts()).signUp;
  const isOpen = await isInvitationOpen(getDatabase(), code);

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <div className="absolute top-5 left-5">
        <LanguagePicker />
      </div>
      <h1 className="font-bold text-3xl">{isOpen ? texts.title : texts.closed}</h1>
      {isOpen ? (
        <SignUpForm code={code} />
      ) : (
        <>
          <p className="text-neutral-400">{texts.closedExplanation}</p>
          <Link href="/sign-in" className="underline underline-offset-4">
            {texts.haveAccount}
          </Link>
        </>
      )}
    </main>
  );
}
