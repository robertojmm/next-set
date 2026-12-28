'use client';

import { useSyncExternalStore } from 'react';

import { LOCALES } from '@/i18n/language';
import { useLanguage } from '@/i18n/language-provider';

const subscribe = () => () => {};

const FORMATS: Record<'moment' | 'day', Intl.DateTimeFormatOptions> = {
  moment: {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  },
  day: { day: 'numeric', month: 'short', year: 'numeric' },
};

export function LocalDate({
  value,
  format = 'moment',
}: {
  value: Date;
  format?: keyof typeof FORMATS;
}) {
  const locale = LOCALES[useLanguage()];
  const text = useSyncExternalStore(
    subscribe,
    () => value.toLocaleString(locale, FORMATS[format]),
    () => '…',
  );

  return <time dateTime={value.toISOString()}>{text}</time>;
}
