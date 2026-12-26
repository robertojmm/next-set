'use client';

import { useSyncExternalStore } from 'react';

import { useLanguage } from '@/i18n/language-provider';

const LOCALES = { en: 'en-GB', es: 'es-ES' };

const subscribe = () => () => {};

export function LocalDate({ value }: { value: Date }) {
  const locale = LOCALES[useLanguage()];
  const text = useSyncExternalStore(
    subscribe,
    () =>
      value.toLocaleString(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    () => '…',
  );

  return <time dateTime={value.toISOString()}>{text}</time>;
}
