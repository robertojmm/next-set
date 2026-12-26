'use client';

import { useEffect, useState } from 'react';

import { useTexts } from '@/i18n/language-provider';

export function RestTimer({
  endsAt,
  onChange,
}: {
  endsAt: number;
  onChange: (endsAt: number | null) => void;
}) {
  const texts = useTexts().workouts;
  const [now, setNow] = useState(() => Date.now());
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const isOver = seconds === 0;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOver) {
      navigator.vibrate?.([200, 100, 200]);
    }
  }, [isOver]);

  return (
    <div className="fixed inset-x-0 bottom-0 border-neutral-700 border-t bg-neutral-900 p-4">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <p role="timer" className="flex-1 font-bold text-2xl tabular-nums">
          {isOver ? texts.go : formatTime(seconds)}
        </p>
        {!isOver && (
          <button
            type="button"
            onClick={() => onChange(endsAt + 30_000)}
            className="h-11 cursor-pointer rounded-lg bg-neutral-800 px-4"
          >
            +30 s
          </button>
        )}
        <button
          type="button"
          onClick={() => onChange(null)}
          className="h-11 cursor-pointer rounded-lg bg-neutral-800 px-4"
        >
          {isOver ? texts.close : texts.skip}
        </button>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
