import { useEffect, useState } from 'react';

import { cancelRestEnd, scheduleRestEnd } from '@/notifications/actions';
import { canNotify } from '@/notifications/push-subscription';

const STORAGE_KEY = 'rest-ends-at';

export function useRest() {
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    const stored = Number(localStorage.getItem(STORAGE_KEY));

    if (stored > Date.now()) {
      setEndsAt(stored);
    }
  }, []);

  function changeEnd(value: number | null) {
    syncNotification(endsAt, value);
    setEndsAt(value);
    localStorage.setItem(STORAGE_KEY, String(value ?? 0));
  }

  return { endsAt, changeEnd };
}

function syncNotification(previousEnd: number | null, end: number | null): void {
  if (!canNotify() || Notification.permission !== 'granted') {
    return;
  }

  const now = Date.now();

  if (end !== null) {
    scheduleRestEnd(Math.ceil((end - now) / 1000)).catch(() => {});
  } else if (previousEnd !== null && previousEnd > now) {
    cancelRestEnd().catch(() => {});
  }
}
