'use client';

import { useEffect, useState } from 'react';

import { useTexts } from '@/i18n/language-provider';
import { testNotification } from '@/notifications/actions';
import { canNotify, subscribeToPush } from '@/notifications/push-subscription';

export function TestNotification({ publicKey }: { publicKey?: string }) {
  const texts = useTexts().notifications;
  const [message, setMessage] = useState('');
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (!canNotify()) {
      return;
    }

    const show = async ({ data }: MessageEvent) => {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(data.title, data.options);
    };

    navigator.serviceWorker.addEventListener('message', show);

    return () => navigator.serviceWorker.removeEventListener('message', show);
  }, []);

  async function send(): Promise<string> {
    if (!canNotify()) {
      return texts.unsupported;
    }

    if (!publicKey) {
      return texts.noKeys;
    }

    if ((await Notification.requestPermission()) !== 'granted') {
      return texts.blocked;
    }

    if (!(await subscribeToPush(publicKey))) {
      return texts.notRegistered;
    }

    setMessage(texts.coming);

    return (await testNotification()) ? texts.sent : texts.notSent;
  }

  async function run() {
    setIsPending(true);
    setMessage('');
    setMessage(await send().catch(() => texts.failed));
    setIsPending(false);
  }

  return (
    <div className="absolute top-5 right-5 flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={run}
        disabled={isPending}
        aria-label={texts.test}
        className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-5"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a2 2 0 0 0 3.4 0" />
        </svg>
      </button>
      <p
        role="status"
        className="max-w-64 rounded-xl bg-neutral-800 p-3 text-right text-sm empty:hidden"
      >
        {message}
      </p>
    </div>
  );
}
