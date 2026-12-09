import React, { useMemo, useState } from 'react';
import { X, Bell, Flame, AlertTriangle } from 'lucide-react';

const ICONS = { reminder: Bell, success: Flame, warning: AlertTriangle, danger: AlertTriangle };

const DISMISSED_KEY = 'fundEvde_dismissedNotifs';

const getDismissed = () => {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
};

// Remembered with today's date, so a reminder comes back the next day.
const setDismissed = (id) => {
  try {
    const map = getDismissed();
    map[id] = new Date().toDateString();
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(map));
  } catch { /* private mode: ignore */ }
};

const isTodayDismissed = (id) => getDismissed()[id] === new Date().toDateString();

// Small dismissible cards on Home (daily reminder, streak). Same look as the rest of the app.
export const NotificationBanner = ({ notifications = [] }) => {
  const [hidden, setHidden] = useState([]);

  const visible = useMemo(
    () => notifications.filter((n) => !hidden.includes(n.id) && !isTodayDismissed(n.id)),
    [notifications, hidden],
  );

  const dismiss = (id) => {
    setDismissed(id);
    setHidden((prev) => [...prev, id]);
  };

  if (visible.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {visible.map((n) => {
        const Icon = ICONS[n.type] || Bell;
        return (
          <div key={n.id} role="status" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
              <Icon size={18} aria-hidden="true" />
            </span>
            <p className="flex-1 text-sm font-semibold leading-snug text-ink">{n.message}</p>
            <button type="button" onClick={() => dismiss(n.id)} aria-label="Dismiss" className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted hover:bg-app">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
