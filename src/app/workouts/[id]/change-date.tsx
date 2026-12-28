'use client';

import { useState, useTransition } from 'react';

import { type GridDay, MonthGrid } from '@/components/month-grid';
import { useTexts } from '@/i18n/language-provider';
import { getDayKey, moveToDay } from '@/training/calendar';

import { changeDate } from '../actions';

export function ChangeDate({
  workoutId,
  startedAt,
  otherDates,
}: {
  workoutId: string;
  startedAt: Date;
  otherDates: Date[];
}) {
  const texts = useTexts();
  const [isOpen, setIsOpen] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const otherDays = new Set(otherDates.map(getDayKey));

  function toggle() {
    setIsOpen(!isOpen);
    setHasFailed(false);
  }

  function choose(day: Date) {
    startSaving(async () => {
      const isChanged = await changeDate(workoutId, moveToDay(startedAt, day, new Date())).catch(
        () => false,
      );

      startSaving(() => {
        setHasFailed(!isChanged);
        setIsOpen(!isChanged);
      });
    });
  }

  function renderDay({ day, date, isToday, isFuture }: GridDay) {
    const isChosen = getDayKey(day) === getDayKey(startedAt);
    const hasOther = otherDays.has(getDayKey(day));

    return (
      <button
        type="button"
        onClick={() => (isChosen ? toggle() : choose(day))}
        disabled={isFuture || isSaving}
        aria-label={hasOther ? `${date}, ${texts.workouts.hasAnother}` : date}
        aria-pressed={isChosen}
        className={`relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm disabled:cursor-default ${
          isChosen
            ? 'bg-lime-400 font-semibold text-neutral-950'
            : 'enabled:hover:bg-neutral-800 disabled:text-neutral-600'
        } ${isToday && !isChosen ? 'outline-2 outline-neutral-400 -outline-offset-2' : ''}`}
      >
        {day.getDate()}
        {hasOther && (
          <span
            className={`absolute bottom-1 size-1 rounded-full ${isChosen ? 'bg-neutral-950' : 'bg-lime-400'}`}
          />
        )}
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        className="cursor-pointer self-start py-2 text-lime-400 text-sm"
      >
        {isOpen ? texts.cancel : texts.workouts.changeDate}
      </button>
      {isOpen && <MonthGrid shown={startedAt} renderDay={renderDay} />}
      <p role="status" className="text-red-400 text-sm">
        {hasFailed && texts.workouts.changeDateFailed}
      </p>
    </div>
  );
}
