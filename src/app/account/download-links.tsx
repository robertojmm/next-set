'use client';

import { useSyncExternalStore } from 'react';

const LINK =
  'flex h-12 items-center justify-center rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-800';

const subscribe = () => () => {};

export function DownloadLinks() {
  const timeZone = useSyncExternalStore(
    subscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => 'UTC',
  );

  return (
    <div className="grid grid-cols-2 gap-2">
      <a href={`/account/download/csv?timeZone=${encodeURIComponent(timeZone)}`} className={LINK}>
        CSV
      </a>
      <a href="/account/download/json" className={LINK}>
        JSON
      </a>
    </div>
  );
}
