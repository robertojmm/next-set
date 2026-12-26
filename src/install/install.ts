import { useSyncExternalStore } from 'react';

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

const listeners = new Set<() => void>();
let installPrompt: InstallPromptEvent | null = null;
let isInstalled = false;

export function listenForInstall(): void {
  isInstalled =
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && navigator.standalone === true);

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    isInstalled = true;
    notify();
  });
}

export function useIsInstalled(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isInstalled,
    () => false,
  );
}

export async function askToInstall(): Promise<boolean> {
  const prompt = installPrompt;

  if (!prompt) {
    return false;
  }

  installPrompt = null;
  await prompt.prompt();

  return true;
}

export function isAppleMobile(): boolean {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  );
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}
