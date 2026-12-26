import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSession } from '@/auth/session';
import { AppVersion } from '@/components/app-version';
import { LanguagePicker } from '@/i18n/language-picker';
import { getTexts } from '@/i18n/server';

import { DemoButton } from './demo-button';
import { SignInForm } from './sign-in-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).signIn.title };
}

export default async function SignInPage() {
  if (await getSession()) {
    redirect('/');
  }

  const texts = await getTexts();

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <div className="absolute top-5 left-5">
        <LanguagePicker />
      </div>
      <h1 className="font-bold text-3xl">Next Set</h1>
      <SignInForm />
      <Link href="/recover" className="text-center text-neutral-400 text-sm underline">
        {texts.signIn.forgotPassword}
      </Link>
      <DemoButton />
      <div className="absolute right-5 bottom-5">
        <AppVersion />
      </div>
    </main>
  );
}
