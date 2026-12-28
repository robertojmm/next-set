import type { Metadata } from 'next';
import Link from 'next/link';

import { requireUser } from '@/auth/session';
import { LocalDate } from '@/components/local-date';
import { getDatabase } from '@/database/connection';
import { getTexts } from '@/i18n/server';
import { getTrainingWeek } from '@/training/training-week.service';
import { getWorkoutName } from '@/workouts/workout-name';
import { listWorkouts } from '@/workouts/workouts.service';

import { WorkoutCalendar } from './workout-calendar';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).workouts.history };
}

export default async function WorkoutsPage() {
  const user = await requireUser();
  const texts = await getTexts();
  const [workouts, weekdays] = await Promise.all([
    listWorkouts(getDatabase(), user.id),
    getTrainingWeek(getDatabase(), user.id),
  ]);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-5">
      <header className="flex flex-col gap-1">
        <Link href="/" className="py-2 text-neutral-400 text-sm">
          ← {texts.homeLink}
        </Link>
        <h1 className="font-bold text-3xl">{texts.workouts.history}</h1>
      </header>

      <WorkoutCalendar workouts={workouts} savedWeekdays={weekdays} />

      {workouts.length === 0 && <p className="text-neutral-400">{texts.workouts.empty}</p>}

      <ul className="flex flex-col gap-2">
        {workouts.map(workout => (
          <li key={workout.id}>
            <Link
              href={`/workouts/${workout.id}`}
              className="flex flex-col gap-1 rounded-xl bg-neutral-900 p-4 hover:bg-neutral-800"
            >
              <span className="break-words font-semibold">{getWorkoutName(workout, texts)}</span>
              <span className="text-neutral-400 text-sm">
                <LocalDate value={workout.startedAt} /> ·{' '}
                {texts.workouts.setCount(workout.setCount)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
