import Link from 'next/link';

import { formatSet } from '@/exercises/format';
import { getTexts } from '@/i18n/server';
import type { Workout } from '@/workouts/workout.types';

export async function WorkoutSummary({ workout }: { workout: Workout }) {
  const texts = (await getTexts()).workouts;

  return workout.exercises.map(exercise => (
    <section key={exercise.id} className="flex flex-col gap-2 rounded-xl bg-neutral-900 p-4">
      <h2 className="font-semibold">
        <Link href={`/exercises/${exercise.slug}`} className="hover:underline">
          {exercise.name}
        </Link>
      </h2>
      {exercise.done.length === 0 && <p className="text-neutral-400 text-sm">{texts.notDone}</p>}
      <ol className="flex flex-col gap-1 text-neutral-300">
        {exercise.done.map(set => (
          <li key={set.position}>{formatSet(set, exercise.measure)}</li>
        ))}
      </ol>
    </section>
  ));
}
