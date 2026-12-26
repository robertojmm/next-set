self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', event => event.waitUntil(showRestEnd()));

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(openApp());
});

const TEXTS = {
  en: { title: 'Rest is over', body: 'Time for the next set.' },
  es: { title: 'Se acabó el descanso', body: 'Toca la siguiente serie.' },
};
const OPTIONS = {
  icon: '/icons/icon-192.png',
  tag: 'rest',
  renotify: true,
  vibrate: [200, 100, 200],
};

async function showRestEnd() {
  const { title, body } = TEXTS[await findLanguage()];
  const options = { ...OPTIONS, body };
  const windows = await findWindows();
  const visible = windows.filter(({ visibilityState }) => visibilityState === 'visible');

  if (visible.length === 0) {
    await self.registration.showNotification(title, options);
  }

  for (const window of visible) {
    window.postMessage({ title, options });
  }
}

async function findLanguage() {
  const cookie = await self.cookieStore?.get('language').catch(() => null);
  const language = cookie?.value ?? navigator.language.slice(0, 2);

  return language in TEXTS ? language : 'en';
}

async function openApp() {
  const [window] = await findWindows();

  return window ? window.focus() : self.clients.openWindow('/');
}

function findWindows() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
}
