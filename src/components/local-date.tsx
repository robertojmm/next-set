'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function LocalDate({ value }: { value: Date }) {
  const text = useSyncExternalStore(
    subscribe,
    () =>
      value.toLocaleString('en-GB', {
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
