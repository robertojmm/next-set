'use client';

import { usePathname } from 'next/navigation';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { cancelRestEnd, scheduleRestEnd } from '@/notifications/actions';
import { canNotify } from '@/notifications/push-subscription';

import { allowBeep } from './beep';
import { RestTimer } from './rest-timer';
import { parseRest, type Rest } from './stored-rest';

const STORAGE_KEY = 'rest';

interface RestControls {
  start: (seconds: number) => void;
  stop: () => void;
}

const RestContext = createContext<RestControls>({ start: () => {}, stop: () => {} });

export function useRest(): RestControls {
  return useContext(RestContext);
}

export function RestProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isSignedOut = pathname === '/sign-in';
  const [rest, setRest] = useState<Rest | null>(null);

  useEffect(() => {
    if (isSignedOut) {
      localStorage.removeItem(STORAGE_KEY);
      setRest(null);
    } else {
      setRest(current => current ?? parseRest(localStorage.getItem(STORAGE_KEY), Date.now()));
    }
  }, [isSignedOut]);

  function change(value: Rest) {
    allowBeep();
    setRest(value);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

    if (hasNotifications()) {
      scheduleRestEnd(Math.ceil((value.endsAt - Date.now()) / 1000)).catch(() => {});
    }
  }

  function start(seconds: number) {
    const { pathname, search } = window.location;

    change({ endsAt: Date.now() + seconds * 1000, returnTo: `${pathname}${search}` });
  }

  function stop() {
    if (rest && rest.endsAt > Date.now() && hasNotifications()) {
      cancelRestEnd().catch(() => {});
    }

    setRest(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <RestContext value={{ start, stop }}>
      {children}
      {rest && !isSignedOut && (
        <RestTimer
          key={rest.endsAt}
          endsAt={rest.endsAt}
          returnTo={rest.returnTo.split('?')[0] === pathname ? undefined : rest.returnTo}
          onExtend={seconds => change({ ...rest, endsAt: rest.endsAt + seconds * 1000 })}
          onStop={stop}
        />
      )}
    </RestContext>
  );
}

function hasNotifications(): boolean {
  return canNotify() && Notification.permission === 'granted';
}
