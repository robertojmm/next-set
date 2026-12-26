import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSession } from '@/auth/session';
import { AppVersion } from '@/components/app-version';

import { DemoButton } from './demo-button';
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
      <Link href="/recover" className="text-center text-neutral-400 text-sm underline">
        Forgot your password?
      </Link>
      <DemoButton />
      <AppVersion />
    </main>
  );
}
