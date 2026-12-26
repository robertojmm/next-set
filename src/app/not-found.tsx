import type { Metadata } from 'next';
import Link from 'next/link';

import { getTexts } from '@/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).notFound.title };
}

export default async function NotFound() {
  const texts = await getTexts();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <h1 className="font-bold text-3xl">{texts.notFound.title}</h1>
      <p className="text-neutral-400">{texts.notFound.explanation}</p>
      <Link href="/" className="underline underline-offset-4">
        {texts.homeLink}
      </Link>
    </main>
  );
}
