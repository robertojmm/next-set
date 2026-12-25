import type { Metadata } from 'next';
import Link from 'next/link';

import type { RoutineExercise } from '@/routines/routine.types';

import { findRoutine } from '../find-routine';
import { DeleteRoutineButton } from './delete-routine-button';

export async function generateMetadata({ params }: PageProps<'/routines/[id]'>): Promise<Metadata> {
  const { name } = await findRoutine((await params).id);

  return { title: `${name} · Gym Tracker` };
}

export default async function RoutinePage({ params }: PageProps<'/routines/[id]'>) {
  const routine = await findRoutine((await params).id);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/routines" className="py-2 text-neutral-400 text-sm">
          ← Routines
        </Link>
        <h1 className="break-words font-bold text-3xl">{routine.name}</h1>
      </header>

      {routine.days.length === 0 && <p className="text-neutral-400">This routine has no days.</p>}

      {routine.days.map(day => (
        <section key={day.id} className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
          <h2 className="break-words font-semibold text-xl">{day.name}</h2>
          {day.exercises.length === 0 && <p className="text-neutral-400">No exercises.</p>}
          <ol className="flex flex-col gap-3">
            {day.exercises.map(exercise => (
              <li key={exercise.id}>
                <Link href={`/exercises/${exercise.slug}`} className="hover:underline">
                  {exercise.name}
                </Link>
                <p className="text-neutral-400 text-sm">
                  {exercise.sets} × {formatTarget(exercise)} · {exercise.restSeconds} s rest
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <Link
        href={`/routines/${routine.id}/edit`}
        className="rounded-xl bg-lime-400 p-4 text-center font-semibold text-neutral-950"
      >
        Edit
      </Link>
      <DeleteRoutineButton routineId={routine.id} />
    </main>
  );
}

function formatTarget({ minTarget, maxTarget, measure }: RoutineExercise): string {
  const target = minTarget === maxTarget ? `${minTarget}` : `${minTarget}-${maxTarget}`;

  return measure === 'time' ? `${target} s` : target;
}
