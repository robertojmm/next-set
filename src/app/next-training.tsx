'use client';

import { useSyncExternalStore } from 'react';

import { LOCALES } from '@/i18n/language';
import { useLanguage, useTexts } from '@/i18n/language-provider';
import { findNextTraining, getDayKey } from '@/training/calendar';
import type { Weekday } from '@/training/weekday';

const subscribe = () => () => {};

export function NextTraining({
  weekdays,
  lastWorkout,
}: {
  weekdays: Weekday[];
  lastWorkout: Date | undefined;
}) {
  const locale = LOCALES[useLanguage()];
  const texts = useTexts().home;
  const text = useSyncExternalStore(subscribe, describe, () => '…');

  function describe(): string {
    const today = new Date();
    const next = findNextTraining(weekdays, today, lastWorkout);
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    if (!next) {
      return '';
    }

    if (getDayKey(next) === getDayKey(today)) {
      return texts.trainToday;
    }

    return getDayKey(next) === getDayKey(tomorrow)
      ? texts.trainTomorrow
      : texts.trainOn(next.toLocaleDateString(locale, { weekday: 'long' }));
  }

  return <p className="text-neutral-300">{text}</p>;
}
