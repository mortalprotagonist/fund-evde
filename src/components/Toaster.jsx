import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { subscribeToasts } from '../lib/toast';

const STYLES = {
  info:    { Icon: Info,         cls: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' },
  success: { Icon: CheckCircle2, cls: 'bg-emerald-700 text-white' },
  error:   { Icon: AlertCircle,  cls: 'bg-rose-700 text-white' },
};

export const Toaster = () => {
  const [items, setItems] = useState([]);

  useEffect(() => subscribeToasts((t) => {
    setItems(prev => [...prev.slice(-2), t]);
    setTimeout(() => setItems(prev => prev.filter(x => x.id !== t.id)), t.duration);
  }), []);

  if (!items.length) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] lg:bottom-6 lg:pl-60 flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      {items.map(({ id, message, kind, action }) => {
        const { Icon, cls } = STYLES[kind] || STYLES.info;
        return (
          <div key={id} className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg ${cls}`}>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{message}</span>
            {action && (
              <button
                onClick={() => { action.onClick(); setItems(prev => prev.filter(x => x.id !== id)); }}
                className="rounded-lg px-2 py-1 text-sm font-extrabold underline underline-offset-2"
              >
                {action.label}
              </button>
            )}
            <button
              onClick={() => setItems(prev => prev.filter(x => x.id !== id))}
              aria-label="Dismiss"
              className="-mr-1 flex h-8 w-8 items-center justify-center rounded-full opacity-80 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
