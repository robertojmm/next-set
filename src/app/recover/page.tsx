import type { Metadata } from 'next';

import { LanguagePicker } from '@/i18n/language-picker';
import { getTexts } from '@/i18n/server';

import { RecoverForm } from './recover-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).recovery.title };
}

export default function RecoverPage() {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-5">
      <div className="absolute top-5 left-5">
        <LanguagePicker />
      </div>
      <RecoverForm />
    </main>
  );
}
