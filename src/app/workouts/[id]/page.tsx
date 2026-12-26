import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';
import { listExercises } from '@/exercises/exercises.service';
import { getPushPublicKey } from '@/notifications/push';
import { isUuid } from '@/uuid';
import { getWorkout } from '@/workouts/workouts.service';

import { DeleteWorkoutButton } from './delete-workout-button';
import { WorkoutHeader } from './workout-header';
import { WorkoutSummary } from './workout-summary';
import { WorkoutTracker } from './workout-tracker';

export const maxDuration = 300;

export const metadata: Metadata = { title: 'Workout' };

export default async function WorkoutPage({ params }: PageProps<'/workouts/[id]'>) {
  const user = await requireUser();
  const { id } = await params;
  const workout = isUuid(id) ? await getWorkout(getDatabase(), user.id, id) : undefined;

  if (!workout) {
    notFound();
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5 pb-32">
      {workout.finishedAt === null ? (
        <WorkoutTracker
          workout={workout}
          exercises={await listExercises(getDatabase())}
          pushPublicKey={user.isDemo ? undefined : getPushPublicKey()}
        />
      ) : (
        <>
          <WorkoutHeader workout={workout} />
          <WorkoutSummary workout={workout} />
          <DeleteWorkoutButton workoutId={workout.id} isOpen={false} />
        </>
      )}
    </main>
  );
}
