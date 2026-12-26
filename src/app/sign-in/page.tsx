import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSession } from '@/auth/session';
import { AppVersion } from '@/components/app-version';

import { SignInForm } from './sign-in-form';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInPage() {
  if (await getSession()) {
    redirect('/');
  }

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">Next Set</h1>
      <SignInForm />
      <p className="text-neutral-400 text-sm">New accounts need an invitation link.</p>
      <AppVersion />
    </main>
  );
}
