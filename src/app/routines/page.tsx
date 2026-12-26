import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { getTexts } from '@/i18n/server';
import { listRoutines } from '@/routines/routines.service';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).routines.title };
}

export default async function RoutinesPage() {
  const user = await requireUser();
  const { homeLink, routines: texts, trainer } = await getTexts();
  const routines = await listRoutines(getDatabase(), user.id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← {homeLink}
        </Link>
        <h1 className="font-bold text-3xl">{texts.title}</h1>
      </header>

      {routines.length === 0 && <p className="text-neutral-400">{texts.empty}</p>}

      <ul className="flex flex-col gap-2">
        {routines.map(routine => (
          <li key={routine.id}>
            <Link
              href={`/routines/${routine.id}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="font-semibold">{routine.name}</span>
              <span className="text-neutral-400 text-sm">{texts.dayCount(routine.dayCount)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/routines/new"
        className="rounded-xl bg-lime-400 p-4 text-center font-semibold text-neutral-950"
      >
        {texts.new}
      </Link>
      <Link
        href="/routines/import"
        className="rounded-xl border border-neutral-700 p-4 text-center font-semibold hover:bg-neutral-900"
      >
        {trainer.title}
      </Link>
    </main>
  );
}
