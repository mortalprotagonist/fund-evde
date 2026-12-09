import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { useInstall } from '../lib/install';
import { InstallButton } from './InstallButton';

const KEY = 'fundEvde_installSnoozeUntil';
const SNOOZE_DAYS = 14;

const snoozed = () => {
  try { return Number(localStorage.getItem(KEY)) > Date.now(); } catch { return false; }
};

// Home card offering to install. Only shown once the person has logged something (they have seen the value),
// and "not now" hides it for two weeks. Settings always keeps an Install entry.
export const InstallCard = ({ show }) => {
  const { mode } = useInstall();
  const [hidden, setHidden] = useState(snoozed);
  if (!show || hidden || mode === 'installed' || mode === 'none') return null;

  const dismiss = () => {
    try { localStorage.setItem(KEY, String(Date.now() + SNOOZE_DAYS * 86400000)); } catch { /* ignore */ }
    setHidden(true);
  };

  return (
    <section aria-label="Install the app" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand-ink"><Smartphone size={18} aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink">Put Fund Evde on your home screen</p>
        <p className="text-xs text-muted">Opens in one tap, works offline.</p>
        <InstallButton className="mt-2 flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-white dark:text-app">Install</InstallButton>
      </div>
      <button type="button" onClick={dismiss} aria-label="Not now" className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted hover:bg-app"><X size={16} /></button>
    </section>
  );
};
