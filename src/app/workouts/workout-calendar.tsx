'use client';

import Link from 'next/link';
import { startTransition, useOptimistic, useState } from 'react';

import { type GridDay, MonthGrid } from '@/components/month-grid';
import { useTexts } from '@/i18n/language-provider';
import { countMonths, getDayKey, groupByDay } from '@/training/calendar';
import { getWeekday, type Weekday } from '@/training/weekday';
import type { WorkoutSummary } from '@/workouts/workout.types';
import { getWorkoutName } from '@/workouts/workout-name';

import { chooseTrainingDays } from './actions';
import { TrainingDays } from './training-days';

const DAY_STYLES = {
  planned: 'border border-lime-400/60 text-lime-400',
  future: 'text-neutral-600',
  past: 'text-neutral-400',
};

export function WorkoutCalendar({
  workouts,
  savedWeekdays,
}: {
  workouts: WorkoutSummary[];
  savedWeekdays: Weekday[];
}) {
  const texts = useTexts();
  const [weekdays, showWeekdays] = useOptimistic(savedWeekdays);
  const [hasFailed, setHasFailed] = useState(false);

  function choose(chosen: Weekday[]) {
    startTransition(async () => {
      showWeekdays(chosen);
      const isSaved = await chooseTrainingDays(chosen).catch(() => false);
      startTransition(() => setHasFailed(!isSaved));
    });
  }

  function countIn(month: Date): number {
    return workouts.filter(({ startedAt }) => countMonths(month, startedAt) === 0).length;
  }

  function renderDay({ day, date, isToday, isFuture }: GridDay) {
    const done = byDay.get(getDayKey(day)) ?? [];
    const isPlanned = (isToday || isFuture) && weekdays.includes(getWeekday(day));

    return done.length > 0 ? (
      <Link
        href={`/workouts/${done[0].id}`}
        aria-label={`${date}: ${done.map(workout => getWorkoutName(workout, texts)).join(', ')}`}
        className={`relative flex size-9 shrink-0 items-center justify-center rounded-full bg-lime-400 font-semibold text-neutral-950 text-sm hover:bg-lime-300 ${
          isToday ? 'outline-2 outline-neutral-100 outline-offset-2' : ''
        }`}
      >
        {day.getDate()}
        {done.length > 1 && (
          <span className="absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full bg-neutral-100 text-[0.65rem]">
            {done.length}
          </span>
        )}
      </Link>
    ) : (
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm ${
          DAY_STYLES[isPlanned ? 'planned' : isFuture ? 'future' : 'past']
        } ${isToday ? 'outline-2 outline-current -outline-offset-2' : ''}`}
      >
        {day.getDate()}
        {isPlanned && <span className="sr-only">, {texts.workouts.planned}</span>}
      </span>
    );
  }

  const byDay = groupByDay(workouts);

  return (
    <>
      <MonthGrid
        oldest={workouts.at(-1)?.startedAt ?? new Date()}
        renderSummary={month => texts.workouts.workoutCount(countIn(month))}
        renderDay={renderDay}
      />
      <TrainingDays weekdays={weekdays} hasFailed={hasFailed} onChange={choose} />
    </>
  );
}
