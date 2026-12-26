self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', event => event.waitUntil(showRestEnd()));

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(openApp());
});

const TITLE = 'Rest is over';
const OPTIONS = {
  body: 'Time for the next set.',
  icon: '/icons/icon-192.png',
  tag: 'rest',
  renotify: true,
  vibrate: [200, 100, 200],
};

async function showRestEnd() {
  const windows = await findWindows();
  const visible = windows.filter(({ visibilityState }) => visibilityState === 'visible');

  if (visible.length === 0) {
    await self.registration.showNotification(TITLE, OPTIONS);
  }

  for (const window of visible) {
    window.postMessage({ title: TITLE, options: OPTIONS });
  }
}

async function openApp() {
  const [window] = await findWindows();

  return window ? window.focus() : self.clients.openWindow('/');
}

function findWindows() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
}
