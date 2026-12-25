import type { Metadata } from 'next';
import Link from 'next/link';

import { isInvitationOpen } from '@/auth/invitations.service';
import { getDatabase } from '@/database/connection';

import { SignUpForm } from './sign-up-form';

export const metadata: Metadata = {
  title: 'Create your account · Gym Tracker',
  referrer: 'no-referrer',
  robots: { index: false },
};

export default async function InvitePage({ params }: PageProps<'/invite/[code]'>) {
  const { code } = await params;
  const isOpen = await isInvitationOpen(getDatabase(), code);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">{isOpen ? 'Create your account' : 'Invitation closed'}</h1>
      {isOpen ? (
        <SignUpForm code={code} />
      ) : (
        <>
          <p className="text-neutral-400">
            This invitation has expired or has already been used. Ask for a new one.
          </p>
          <Link href="/sign-in" className="underline underline-offset-4">
            I already have an account
          </Link>
        </>
      )}
    </main>
  );
}
