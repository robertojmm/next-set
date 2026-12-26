import Link from 'next/link';

import { LocalDate } from '@/components/local-date';
import type { Workout } from '@/workouts/workout.types';

export function WorkoutHeader({ workout }: { workout: Workout }) {
  const isOpen = workout.finishedAt === null;

  return (
    <header className="flex flex-col gap-1">
      <Link href={isOpen ? '/' : '/workouts'} className="py-2 text-neutral-400 text-sm">
        {isOpen ? '← Home' : '← History'}
      </Link>
      <h1 className="break-words font-bold text-3xl">{workout.name}</h1>
      <p className="text-neutral-400 text-sm">
        {workout.routineName && `${workout.routineName} · `}
        <LocalDate value={workout.startedAt} />
      </p>
    </header>
  );
}
