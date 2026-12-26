import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { LocalDate } from '@/components/local-date';
import { getDatabase } from '@/database/connection';
import { listWorkouts } from '@/workouts/workouts.service';

export const metadata: Metadata = { title: 'History · Gym Tracker' };

export default async function WorkoutsPage() {
  const user = await requireUser();
  const workouts = await listWorkouts(getDatabase(), user.id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← Home
        </Link>
        <h1 className="font-bold text-3xl">History</h1>
      </header>

      {workouts.length === 0 && (
        <p className="text-neutral-400">The workouts you finish will be here.</p>
      )}

      <ul className="flex flex-col gap-2">
        {workouts.map(workout => (
          <li key={workout.id}>
            <Link
              href={`/workouts/${workout.id}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="break-words font-semibold">{workout.name}</span>
              <span className="text-neutral-400 text-sm">
                <LocalDate value={workout.startedAt} /> ·{' '}
                {workout.setCount === 1 ? '1 set' : `${workout.setCount} sets`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
