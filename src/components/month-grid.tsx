'use client';

import { type ReactNode, useState, useSyncExternalStore } from 'react';

import { LOCALES } from '@/i18n/language';
import { useLanguage, useTexts } from '@/i18n/language-provider';
import { countMonths, getDayKey, getMonthDays } from '@/training/calendar';
import { getWeekday, WEEKDAYS } from '@/training/weekday';

import { Icon } from './icon';

const WEEK = getMonthDays(2024, 0).slice(0, WEEKDAYS.length);
const ARROW =
  'flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-neutral-800 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

const subscribe = () => () => {};

export interface GridDay {
  day: Date;
  date: string;
  isToday: boolean;
  isFuture: boolean;
}

interface MonthGridProps {
  shown?: Date;
  oldest?: Date;
  renderSummary?: (month: Date) => ReactNode;
  renderDay: (day: GridDay) => ReactNode;
}

export function MonthGrid(props: MonthGridProps) {
  const isInBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <section className="min-h-84 rounded-xl bg-neutral-900 p-3">
      {isInBrowser && <Month {...props} />}
    </section>
  );
}

function Month({ shown, oldest, renderSummary, renderDay }: MonthGridProps) {
  const locale = LOCALES[useLanguage()];
  const texts = useTexts().calendar;
  const today = new Date();
  const [monthsAgo, setMonthsAgo] = useState(shown ? countMonths(shown, today) : 0);
  const month = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonthsAgo(monthsAgo + 1)}
          disabled={oldest && monthsAgo >= countMonths(oldest, today)}
          aria-label={texts.previousMonth}
          className={ARROW}
        >
          <Icon name="chevron" className="size-5 rotate-180" />
        </button>
        <div aria-live="polite" className="text-center">
          <h2 className="font-semibold first-letter:uppercase">
            {month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
          </h2>
          {renderSummary && <p className="text-neutral-400 text-sm">{renderSummary(month)}</p>}
        </div>
        <button
          type="button"
          onClick={() => setMonthsAgo(monthsAgo - 1)}
          disabled={monthsAgo <= 0}
          aria-label={texts.nextMonth}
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
        {getMonthDays(month.getFullYear(), month.getMonth()).map(day => {
          const isToday = getDayKey(day) === getDayKey(today);

          return (
            <li
              key={getDayKey(day)}
              aria-current={isToday ? 'date' : undefined}
              style={
                day.getDate() === 1
                  ? { gridColumnStart: WEEKDAYS.indexOf(getWeekday(day)) + 1 }
                  : undefined
              }
              className="flex justify-center"
            >
              {renderDay({
                day,
                date: day.toLocaleDateString(locale, { day: 'numeric', month: 'long' }),
                isToday,
                isFuture: day > today,
              })}
            </li>
          );
        })}
      </ol>
    </>
  );
}
