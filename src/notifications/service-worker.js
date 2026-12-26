self.addEventListener('push', event => event.waitUntil(showRestEnd()));

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(openApp());
});

async function showRestEnd() {
  const windows = await findWindows();
  const isAppVisible = windows.some(({ visibilityState }) => visibilityState === 'visible');

  if (!isAppVisible) {
    await self.registration.showNotification('Rest is over', {
      body: 'Time for the next set.',
      icon: '/icons/icon-192.png',
      tag: 'rest',
      renotify: true,
      vibrate: [200, 100, 200],
    });
  }
}

async function openApp() {
  const [window] = await findWindows();

  return window ? window.focus() : self.clients.openWindow('/');
}

function findWindows() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
}
