import { useSyncExternalStore } from 'react';

// "Install the app" support.
// Chrome, Edge and Android fire `beforeinstallprompt`; we keep that event and show our own button.
// iPhone and iPad Safari never fire it, so there we show "Share, then Add to Home Screen" steps instead.
// This file is imported from main.jsx so the event is caught even before the first screen is drawn.
let deferred = null;
let installed = false;
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

export const isStandalone = () => typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true);

export const isIos = () => typeof navigator !== 'undefined'
  && (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // stop the browser's own mini bar, we show our button
    deferred = e;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    emit();
  });
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
// A stable string snapshot: 'installed' | 'prompt' | 'ios' | 'none'
const snapshot = () => {
  if (installed || isStandalone()) return 'installed';
  if (deferred) return 'prompt';
  if (isIos()) return 'ios';
  return 'none';
};

// Returns { mode, install }. `install()` opens the browser's install dialog (mode 'prompt' only).
export const useInstall = () => {
  const mode = useSyncExternalStore(subscribe, snapshot, () => 'none');
  const install = async () => {
    if (!deferred) return;
    const e = deferred;
    deferred = null; // the event can only be used once
    emit();
    try { await e.prompt(); await e.userChoice; } catch { /* closed or unsupported: ignore */ }
  };
  return { mode, install };
};
