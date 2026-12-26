'use client';

import { useEffect, useState } from 'react';

import { useTexts } from '@/i18n/language-provider';
import { canNotify, subscribeToPush } from '@/notifications/push-subscription';

type Status = 'hidden' | 'offered' | 'pending' | 'failed';

export function RestNotifications({ publicKey }: { publicKey: string }) {
  const texts = useTexts().notifications;
  const [status, setStatus] = useState<Status>('hidden');

  useEffect(() => {
    if (!canNotify()) {
      return;
    }

    if (Notification.permission === 'default') {
      setStatus('offered');
    } else if (Notification.permission === 'granted') {
      subscribeToPush(publicKey).catch(() => setStatus('failed'));
    }
  }, [publicKey]);

  async function turnOn() {
    setStatus('pending');

    if ((await Notification.requestPermission()) !== 'granted') {
      setStatus('hidden');
      return;
    }

    const isOn = await subscribeToPush(publicKey).catch(() => false);
    setStatus(isOn ? 'hidden' : 'failed');
  }

  if (status === 'hidden') {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={turnOn}
        disabled={status === 'pending'}
        className="h-12 cursor-pointer rounded-xl border border-neutral-700 font-semibold disabled:opacity-40"
      >
        {texts.turnOn}
      </button>
      {status === 'failed' && (
        <p role="alert" className="text-red-400 text-sm">
          {texts.turnOnFailed}
        </p>
      )}
    </div>
  );
}
