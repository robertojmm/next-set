import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listRoutines } from '@/routines/routines.service';

export const metadata: Metadata = { title: 'Routines · Gym Tracker' };

export default async function RoutinesPage() {
  const user = await requireUser();
  const routines = await listRoutines(getDatabase(), user.id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← Home
        </Link>
        <h1 className="font-bold text-3xl">Routines</h1>
      </header>

      {routines.length === 0 && (
        <p className="text-neutral-400">
          You have no routines yet. A routine is the plan you repeat: its days, and the exercises of
          each one.
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {routines.map(routine => (
          <li key={routine.id}>
            <Link
              href={`/routines/${routine.id}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="font-semibold">{routine.name}</span>
              <span className="text-neutral-400 text-sm">
                {routine.dayCount === 1 ? '1 day' : `${routine.dayCount} days`}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/routines/new"
        className="rounded-xl bg-lime-400 p-4 text-center font-semibold text-neutral-950"
      >
        New routine
      </Link>
      <Link
        href="/routines/import"
        className="rounded-xl border border-neutral-700 p-4 text-center font-semibold hover:bg-neutral-900"
      >
        Create with an AI
      </Link>
    </main>
  );
}
