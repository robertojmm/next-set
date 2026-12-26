import { subscribe } from './actions';

export function canNotify(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function subscribeToPush(publicKey: string): Promise<boolean> {
  await navigator.serviceWorker.register(new URL('./service-worker.js', import.meta.url), {
    scope: '/',
    updateViaCache: 'none',
  });
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  });

  return subscribe(subscription.endpoint);
}
