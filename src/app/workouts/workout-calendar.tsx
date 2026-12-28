'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';

import { Icon } from '@/components/icon';
import { LOCALES } from '@/i18n/language';
import { useLanguage, useTexts } from '@/i18n/language-provider';
import type { WorkoutSummary } from '@/workouts/workout.types';
import { getWorkoutName } from '@/workouts/workout-name';

import { countMonths, getDayKey, getMonthDays, getWeekday, groupByDay } from './calendar';

const WEEK = getMonthDays(2024, 0).slice(0, 7);
const ARROW =
  'flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-neutral-800 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

const subscribe = () => () => {};

export function WorkoutCalendar({ workouts }: { workouts: WorkoutSummary[] }) {
  const isInBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <section className="min-h-84 rounded-xl bg-neutral-900 p-3">
      {isInBrowser && <Month workouts={workouts} />}
    </section>
  );
}

function Month({ workouts }: { workouts: WorkoutSummary[] }) {
  const locale = LOCALES[useLanguage()];
  const texts = useTexts();
  const [monthsAgo, setMonthsAgo] = useState(0);

  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);
  const oldest = workouts.at(-1)?.startedAt ?? today;
  const byDay = groupByDay(workouts);
  const days = getMonthDays(first.getFullYear(), first.getMonth());
  const count = workouts.filter(({ startedAt }) => countMonths(first, startedAt) === 0).length;

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonthsAgo(monthsAgo + 1)}
          disabled={monthsAgo >= countMonths(oldest, today)}
          aria-label={texts.workouts.previousMonth}
          className={ARROW}
        >
          <Icon name="chevron" className="size-5 rotate-180" />
        </button>
        <div aria-live="polite" className="text-center">
          <h2 className="font-semibold first-letter:uppercase">
            {first.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
          </h2>
          <p className="text-neutral-400 text-sm">{texts.workouts.workoutCount(count)}</p>
        </div>
        <button
          type="button"
          onClick={() => setMonthsAgo(monthsAgo - 1)}
          disabled={monthsAgo === 0}
          aria-label={texts.workouts.nextMonth}
          className={ARROW}
        >
          <Icon name="chevron" />
        </button>
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-7 py-2 text-center text-neutral-400 text-xs"
      >
        {WEEK.map(day => (
          <span key={day.getDate()}>{day.toLocaleDateString(locale, { weekday: 'narrow' })}</span>
        ))}
      </div>

      <ol className="grid grid-cols-7 gap-y-1">
        {days.map(day => {
          const key = getDayKey(day);
          const done = byDay.get(key) ?? [];
          const isToday = key === getDayKey(today);
          const date = day.toLocaleDateString(locale, { day: 'numeric', month: 'long' });

          return (
            <li
              key={key}
              aria-current={isToday ? 'date' : undefined}
              style={day.getDate() === 1 ? { gridColumnStart: getWeekday(day) + 1 } : undefined}
              className="flex justify-center"
            >
              {done.length > 0 ? (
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
                    isToday ? 'outline-2 outline-neutral-400 -outline-offset-2' : ''
                  } ${day > today ? 'text-neutral-600' : 'text-neutral-400'}`}
                >
                  {day.getDate()}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
