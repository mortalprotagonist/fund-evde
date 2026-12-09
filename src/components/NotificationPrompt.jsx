import React, { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { isSubscribed } from '../lib/oneSignal';

const PROMPT_DISMISSED_KEY = 'fundEvde_notifPromptDismissed';

// Opt-in card for the daily reminder (push). Shown a few seconds after Home loads, until accepted or dismissed.
export const NotificationPrompt = () => {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    let timer;
    let cancelled = false;
    try { if (localStorage.getItem(PROMPT_DISMISSED_KEY)) return undefined; } catch { /* ignore */ }
    (async () => {
      const subscribed = await isSubscribed();
      // Small delay so the card does not pop in while the page is still loading.
      if (!subscribed && !cancelled) timer = setTimeout(() => setShow(true), 3000);
    })();
    return () => { cancelled = true; clearTimeout(timer); };
  }, []);

  const handleDismiss = () => {
    try { localStorage.setItem(PROMPT_DISMISSED_KEY, '1'); } catch { /* ignore */ }
    setShow(false);
  };

  const handleEnable = async () => {
    setLoading(true);
    try {
      const permission = await window.Notification.requestPermission();
      if (permission === 'granted') {
        const { initOneSignal, registerPush } = await import('../lib/oneSignal.js');
        await initOneSignal();
        await registerPush();
        setGranted(true);
        setTimeout(() => setShow(false), 2000);
      } else {
        handleDismiss();
      }
    } catch (err) {
      console.warn('Notification permission error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <section aria-label="Daily reminder" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
        <Bell size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        {granted ? (
          <p className="text-sm font-bold text-money-in">Reminders are on. We will nudge you once a day.</p>
        ) : (
          <>
            <p className="text-sm font-bold text-ink">Get a daily reminder to log</p>
            <p className="text-xs text-muted">Works even when the app is closed.</p>
            <button type="button" onClick={handleEnable} disabled={loading} className="mt-2 h-10 rounded-xl bg-brand px-4 text-xs font-bold text-white disabled:opacity-60 dark:text-app">
              {loading ? 'Turning on…' : 'Turn on'}
            </button>
          </>
        )}
      </div>
      <button type="button" onClick={handleDismiss} aria-label="Not now" className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted hover:bg-app">
        <X size={16} />
      </button>
    </section>
  );
};
