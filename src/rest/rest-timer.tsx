'use client';

import Link from 'next/link';
import { useEffect, useEffectEvent, useState } from 'react';

import { useTexts } from '@/i18n/language-provider';

import { beep } from './beep';

const MAX_DELAY_MS = 3000;

export function RestTimer({
  endsAt,
  returnTo,
  onExtend,
  onStop,
}: {
  endsAt: number;
  returnTo?: string;
  onExtend: (seconds: number) => void;
  onStop: () => void;
}) {
  const texts = useTexts().workouts;
  const [now, setNow] = useState(() => Date.now());
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const isOver = seconds === 0;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);

    return () => clearInterval(timer);
  }, []);

  const alertUser = useEffectEvent(() => {
    if (Date.now() - endsAt < MAX_DELAY_MS) {
      navigator.vibrate?.([200, 100, 200]);
      beep().catch(() => {});
    }
  });

  useEffect(() => {
    if (isOver) {
      alertUser();
    }
  }, [isOver]);

  return (
    <>
      <div className="h-20" />
      <div className="fixed inset-x-0 bottom-0 z-10 border-neutral-700 border-t bg-neutral-900 p-4">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <p role="timer" className="font-bold text-2xl tabular-nums">
              {isOver ? texts.go : formatTime(seconds)}
            </p>
            {returnTo && (
              <Link href={returnTo} className="py-3 text-lime-400 text-sm">
                {texts.goBack}
              </Link>
            )}
          </div>
          {!isOver && (
            <button
              type="button"
              onClick={() => onExtend(30)}
              className="h-11 cursor-pointer rounded-lg bg-neutral-800 px-4"
            >
              +30 s
            </button>
          )}
          <button
            type="button"
            onClick={() => onStop()}
            className="h-11 cursor-pointer rounded-lg bg-neutral-800 px-4"
          >
            {isOver ? texts.close : texts.skip}
          </button>
        </div>
      </div>
    </>
  );
}

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
