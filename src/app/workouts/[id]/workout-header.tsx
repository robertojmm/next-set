'use client';

import Link from 'next/link';

import { LocalDate } from '@/components/local-date';
import { useTexts } from '@/i18n/language-provider';
import type { Workout } from '@/workouts/workout.types';
import { getWorkoutName } from '@/workouts/workout-name';

export function WorkoutHeader({ workout }: { workout: Workout }) {
  const texts = useTexts();
  const isOpen = workout.finishedAt === null;

  return (
    <header className="flex flex-col gap-1">
      <Link href={isOpen ? '/' : '/workouts'} className="py-2 text-neutral-400 text-sm">
        ← {isOpen ? texts.homeLink : texts.workouts.history}
      </Link>
      <h1 className="break-words font-bold text-3xl">{getWorkoutName(workout, texts)}</h1>
      <p className="text-neutral-400 text-sm">
        {workout.routineName && `${workout.routineName} · `}
        <LocalDate value={workout.startedAt} />
      </p>
    </header>
  );
}
