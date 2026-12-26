import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { formatTarget } from '@/exercises/format';
import { getTexts } from '@/i18n/server';

import { startDay } from '../../workouts/actions';
import { findRoutine } from '../find-routine';
import { DeleteRoutineButton } from './delete-routine-button';

export async function generateMetadata({ params }: PageProps<'/routines/[id]'>): Promise<Metadata> {
  const { name } = await findRoutine((await params).id);

  return { title: name };
}

export default async function RoutinePage({ params }: PageProps<'/routines/[id]'>) {
  const user = await requireUser();
  const { discarded: discardedTexts, rest, routines: texts } = await getTexts();
  const routine = await findRoutine((await params).id);
  const discarded = await listDiscarded(getDatabase(), user.id);
  const hasDiscarded = routine.days.some(day =>
    day.exercises.some(({ slug }) => discarded.includes(slug)),
  );

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/routines" className="py-2 text-neutral-400 text-sm">
          ← {texts.title}
        </Link>
        <h1 className="break-words font-bold text-3xl">{routine.name}</h1>
      </header>

      {hasDiscarded && (
        <p className="rounded-xl bg-neutral-900 p-4 text-amber-400 text-sm">
          {discardedTexts.inRoutine}
        </p>
      )}

      {routine.days.length === 0 && <p className="text-neutral-400">{texts.noDays}</p>}

      {routine.days.map((day, position) => (
        <section key={day.id} className="flex flex-col gap-3 rounded-xl bg-neutral-900 p-4">
          <h2 className="break-words font-semibold text-xl">{day.name}</h2>
          {day.exercises.length === 0 && <p className="text-neutral-400">{texts.noExercises}</p>}
          <ol className="flex flex-col gap-3">
            {day.exercises.map(exercise => (
              <li key={exercise.id}>
                <Link href={`/exercises/${exercise.slug}`} className="hover:underline">
                  {exercise.name}
                </Link>
                <p className="text-neutral-400 text-sm">
                  {exercise.sets} × {formatTarget(exercise)} · {rest(exercise.restSeconds)}
                </p>
                {discarded.includes(exercise.slug) && (
                  <p className="text-amber-400 text-sm">{discardedTexts.mark}</p>
                )}
              </li>
            ))}
          </ol>
          <form action={startDay.bind(null, routine.id, position)}>
            <button
              type="submit"
              className="h-11 w-full cursor-pointer rounded-lg border border-neutral-700 font-semibold text-lime-400 hover:bg-neutral-800"
            >
              {texts.startDay}
            </button>
          </form>
        </section>
      ))}

      <Link
        href={`/routines/${routine.id}/edit`}
        className="rounded-xl bg-lime-400 p-4 text-center font-semibold text-neutral-950"
      >
        {texts.edit}
      </Link>
      <DeleteRoutineButton routineId={routine.id} />
    </main>
  );
}
