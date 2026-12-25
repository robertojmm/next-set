import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSession } from '@/auth/session';

import { SignInForm } from './sign-in-form';

export const metadata: Metadata = { title: 'Sign in · Gym Tracker' };

export default async function SignInPage() {
  if (await getSession()) {
    redirect('/');
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">Gym Tracker</h1>
      <SignInForm />
      <p className="text-neutral-400 text-sm">New accounts need an invitation link.</p>
    </main>
  );
}
