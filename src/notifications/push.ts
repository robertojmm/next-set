import { sendNotification, WebPushError } from 'web-push';

import { requireEnv } from '@/env';

import type { SendPush } from './rest.service';

const ONE_MINUTE = 60;
const GONE = [404, 410];

export function getPushPublicKey(): string | undefined {
  return process.env.VAPID_PRIVATE_KEY ? process.env.VAPID_PUBLIC_KEY : undefined;
}

export const sendPush: SendPush = async endpoint => {
  try {
    await sendNotification({ endpoint, keys: { p256dh: '', auth: '' } }, null, {
      TTL: ONE_MINUTE,
      urgency: 'high',
      timeout: 10_000,
      vapidDetails: {
        subject: `https://${new URL(requireEnv('APP_URL')).hostname}`,
        publicKey: requireEnv('VAPID_PUBLIC_KEY'),
        privateKey: requireEnv('VAPID_PRIVATE_KEY'),
      },
    });

    return 'sent';
  } catch (error) {
    if (error instanceof WebPushError && GONE.includes(error.statusCode)) {
      return 'expired';
    }

    throw error;
  }
};
