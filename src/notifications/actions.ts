'use server';

import { setTimeout } from 'node:timers/promises';
import { after } from 'next/server';

import { requireMember, requireUser } from '@/auth/session';
import { getDatabase } from '@/database/connection';

import { getPushPublicKey, sendPush } from './push';
import { isPushEndpoint } from './push-endpoint';
import { cancelRest, endRest, notifyDevices, saveSubscription, startRest } from './rest.service';

const MAX_SECONDS = 285;
const TEST_DELAY_MS = 5000;

export async function subscribe(endpoint: string): Promise<boolean> {
  const user = await requireMember();

  if (!isPushEndpoint(endpoint)) {
    return false;
  }

  await saveSubscription(getDatabase(), user.id, endpoint);

  return true;
}

export async function scheduleRestEnd(seconds: number): Promise<void> {
  const user = await requireUser();
  const isValid = Number.isInteger(seconds) && seconds > 0 && seconds <= MAX_SECONDS;

  if (!isValid || user.isDemo || !getPushPublicKey()) {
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

export async function testNotification(): Promise<boolean> {
  const user = await requireMember();
  const sending = setTimeout(TEST_DELAY_MS).then(() =>
    notifyDevices(getDatabase(), user.id, sendPush),
  );

  after(() => sending);

  return (await sending) > 0;
}
