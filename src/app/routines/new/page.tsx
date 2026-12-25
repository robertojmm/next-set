import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listExercises } from '@/exercises/exercises.service';

import { RoutineEditor } from '../routine-editor';

export const metadata: Metadata = { title: 'New routine · Gym Tracker' };

const EMPTY_ROUTINE = { name: '', days: [{ name: 'Day A', exercises: [] }] };

export default async function NewRoutinePage() {
  await requireUser();

  const exercises = await listExercises(getDatabase());

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/routines" className="py-2 text-neutral-400 text-sm">
          ← Cancel
        </Link>
        <h1 className="font-bold text-3xl">New routine</h1>
      </header>
      <RoutineEditor routineId={null} initial={EMPTY_ROUTINE} exercises={exercises} />
    </main>
  );
}
