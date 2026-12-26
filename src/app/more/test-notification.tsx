'use client';

import { useEffect, useState } from 'react';

import { Icon } from '@/components/icon';
import { MENU_ROW } from '@/components/menu';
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
    <div>
      <button
        type="button"
        onClick={run}
        disabled={isPending}
        className={`${MENU_ROW} cursor-pointer hover:bg-neutral-800 disabled:cursor-default disabled:opacity-60`}
      >
        <Icon name="bell" />
        {texts.test}
      </button>
      <p role="status" className="pr-4 pb-4 pl-12.5 text-neutral-400 text-sm empty:hidden">
        {message}
      </p>
    </div>
  );
}
