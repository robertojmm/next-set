'use server';

import { setTimeout } from 'node:timers/promises';
import { after } from 'next/server';

import { requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';

import { getPushPublicKey, sendPush } from './push';
import { isPushEndpoint } from './push-endpoint';
import { cancelRest, endRest, saveSubscription, startRest } from './rest.service';

const MAX_SECONDS = 285;

export async function subscribe(endpoint: string): Promise<boolean> {
  const user = await requireUser();

  if (!isPushEndpoint(endpoint)) {
    return false;
  }

  await saveSubscription(getDatabase(), user.id, endpoint);

  return true;
}

export async function scheduleRestEnd(seconds: number): Promise<void> {
  const user = await requireUser();
  const isValid = Number.isInteger(seconds) && seconds > 0 && seconds <= MAX_SECONDS;

  if (!isValid || !getPushPublicKey()) {
    await cancelRest(getDatabase(), user.id);
    return;
  }

  const restId = await startRest(getDatabase(), user.id);

  after(async () => {
    await setTimeout(seconds * 1000);
    await endRest(getDatabase(), user.id, restId, sendPush);
  });
}

export async function cancelRestEnd(): Promise<void> {
  const user = await requireUser();

  await cancelRest(getDatabase(), user.id);
}
