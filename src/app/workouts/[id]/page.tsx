import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listDiscarded } from '@/exercises/discarded.service';
import { listExercises } from '@/exercises/exercises.service';
import { getLanguage, getTexts } from '@/i18n/server';
import { getPushPublicKey } from '@/notifications/push';
import { isUuid } from '@/uuid';
import { getWorkout, listWorkouts } from '@/workouts/workouts.service';

import { ChangeDate } from './change-date';
import { DeleteWorkoutButton } from './delete-workout-button';
import { WorkoutHeader } from './workout-header';
import { WorkoutSummary } from './workout-summary';
import { WorkoutTracker } from './workout-tracker';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).workouts.title };
}

export default async function WorkoutPage({ params }: PageProps<'/workouts/[id]'>) {
  const user = await requireUser();
  const language = await getLanguage();
  const { id } = await params;
  const workout = isUuid(id) ? await getWorkout(getDatabase(), user.id, id, language) : undefined;

  if (!workout) {
    notFound();
  }

  if (workout.finishedAt !== null) {
    const others = (await listWorkouts(getDatabase(), user.id)).filter(other => other.id !== id);

    return (
      <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
        <div className="flex flex-col">
          <WorkoutHeader workout={workout} />
          <ChangeDate
            workoutId={workout.id}
            startedAt={workout.startedAt}
            otherDates={others.map(({ startedAt }) => startedAt)}
          />
        </div>
        <WorkoutSummary workout={workout} />
        <DeleteWorkoutButton workoutId={workout.id} isOpen={false} />
      </main>
    );
  }

  const [exercises, discarded] = await Promise.all([
    listExercises(getDatabase(), language),
    listDiscarded(getDatabase(), user.id),
  ]);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <WorkoutTracker
        workout={workout}
        exercises={exercises}
        discarded={discarded}
        pushPublicKey={user.isDemo ? undefined : getPushPublicKey()}
      />
    </main>
  );
}
