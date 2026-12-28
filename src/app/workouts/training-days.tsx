'use client';

import { LOCALES } from '@/i18n/language';
import { useLanguage, useTexts } from '@/i18n/language-provider';
import { getMonthDays } from '@/training/calendar';
import { getWeekday, WEEKDAYS, type Weekday } from '@/training/weekday';

const WEEK = getMonthDays(2024, 0).slice(0, WEEKDAYS.length);

export function TrainingDays({
  weekdays,
  hasFailed,
  onChange,
}: {
  weekdays: Weekday[];
  hasFailed: boolean;
  onChange: (weekdays: Weekday[]) => void;
}) {
  const locale = LOCALES[useLanguage()];
  const texts = useTexts().workouts;

  function toggle(weekday: Weekday) {
    onChange(WEEKDAYS.filter(day => weekdays.includes(day) !== (day === weekday)));
  }

  return (
    <fieldset className="rounded-xl bg-neutral-900 p-4">
      <legend className="float-left mb-3 font-semibold">{texts.trainingDays}</legend>
      <div className="clear-both flex justify-between gap-1">
        {WEEK.map(day => {
          const weekday = getWeekday(day);
          const isChosen = weekdays.includes(weekday);

          return (
            <button
              key={weekday}
              type="button"
              onClick={() => toggle(weekday)}
              aria-pressed={isChosen}
              aria-label={day.toLocaleDateString(locale, { weekday: 'long' })}
              className={`h-11 flex-1 cursor-pointer rounded-lg border text-sm ${
                isChosen
                  ? 'border-lime-400 font-semibold text-lime-400'
                  : 'border-neutral-700 text-neutral-400 hover:bg-neutral-800'
              }`}
            >
              {day.toLocaleDateString(locale, { weekday: 'narrow' })}
            </button>
          );
        })}
      </div>
      <p role="status" className="text-red-400 text-sm">
        {hasFailed && <span className="block pt-3">{texts.trainingDaysFailed}</span>}
      </p>
    </fieldset>
  );
}
