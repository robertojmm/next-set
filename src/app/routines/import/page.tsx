import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listExercises } from '@/exercises/exercises.service';

import { RoutineImport } from './routine-import';

export const metadata: Metadata = { title: 'Create with an AI · Gym Tracker' };

export default async function ImportRoutinePage() {
  await requireUser();

  const exercises = await listExercises(getDatabase());

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/routines" className="py-2 text-neutral-400 text-sm">
          ← Cancel
        </Link>
        <h1 className="font-bold text-3xl">Create with an AI</h1>
      </header>
      <RoutineImport exercises={exercises} />
    </main>
  );
}
