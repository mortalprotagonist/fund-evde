import { localDateStr, addDays } from './quickAdd.js';

const DAY_MS = 86400000;
const monthName = (d) => d.toLocaleDateString('en-IN', { month: 'long' });

// Everything Home needs, from the expense list (any order) and the monthly limit (0 = none).
// Entries dated after `now` are "coming up" and are not counted as spent yet.
export const homeStats = (expenses, limit = 0, now = new Date()) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const day = now.getDate();
  const monthStart = new Date(y, m, 1);
  const nextMonth = new Date(y, m + 1, 1);
  const daysInMonth = Math.round((nextMonth - monthStart) / DAY_MS);
  const prevStart = new Date(y, m - 1, 1);
  const prevDays = new Date(y, m, 0).getDate();
  const prevCut = new Date(y, m - 1, Math.min(day, prevDays) + 1); // exclusive

  let spent = 0;
  let prevSpent = 0;
  let count = 0;
  const perDay = new Map();
  const upcoming = [];

  expenses.forEach((e) => {
    const d = new Date(e.date);
    if (d.getTime() > now.getTime()) { upcoming.push(e); return; }
    const key = localDateStr(d);
    perDay.set(key, (perDay.get(key) || 0) + e.amount);
    if (d >= monthStart) { spent += e.amount; count += 1; }
    else if (d >= prevStart && d < prevCut) prevSpent += e.amount;
  });

  // Streak: consecutive days with an entry, counting back from today (or yesterday if today is empty).
  let cursor = perDay.has(localDateStr(now)) ? now : addDays(now, -1);
  let streak = 0;
  while (perDay.has(localDateStr(cursor))) { streak += 1; cursor = addDays(cursor, -1); }

  const week = Array.from({ length: 7 }, (_, i) => perDay.get(localDateStr(addDays(now, i - 6))) || 0);

  const daysLeft = daysInMonth - day;
  const hasLimit = limit > 0;
  const state = !hasLimit ? 'track' : spent > limit ? 'over' : 'limit';
  const left = Math.max(limit - spent, 0);

  return {
    state,
    spent,
    prevSpent,
    count,
    limit,
    left,
    over: Math.max(spent - limit, 0),
    pct: hasLimit ? Math.min(100, Math.round((spent / limit) * 100)) : 0,
    daysLeft,
    perDay: daysLeft > 0 ? Math.round(left / daysLeft) : Math.round(left),
    streak,
    week,
    upcoming: upcoming.sort((a, b) => new Date(a.date) - new Date(b.date)),
    monthName: monthName(now),
    prevMonthName: monthName(prevStart),
    resetLabel: nextMonth.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
  };
};

// Latest entries (spending and money in) up to now, newest first.
export const recentEntries = (expenses, incomes, limit = 3, now = new Date()) => {
  const rows = [
    ...expenses.map((e) => ({ id: `e-${e.id}`, income: false, title: e.note || e.categoryName || 'Expense', sub: e.categoryName || 'Expense', amount: e.amount, colorHex: e.colorHex, date: e.date })),
    ...incomes.map((i) => ({ id: `i-${i.id}`, income: true, title: i.note || i.sourceName || 'Money in', sub: i.sourceName || 'Money in', amount: i.amount, colorHex: i.colorHex, date: i.date })),
  ].filter((r) => new Date(r.date).getTime() <= now.getTime());
  return rows.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
};

export const greeting = (now = new Date()) => {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Font size for the big number on Home: shrinks as the text gets longer so it always fits the card.
// (Full class names, so Tailwind can see them.)
export const heroSizeClass = (text) => {
  const n = String(text).length;
  if (n <= 8) return 'text-[52px]';
  if (n === 9) return 'text-[46px]';
  if (n === 10) return 'text-[42px]';
  if (n === 11) return 'text-[38px]';
  if (n === 12) return 'text-[34px]';
  if (n <= 14) return 'text-[30px]';
  return 'text-[26px]';
};

// Same idea for the total inside the spending-split donut, which has much less room (about 120px across).
export const donutSizeClass = (text) => {
  const n = String(text).length;
  if (n <= 8) return 'text-xl';
  if (n <= 10) return 'text-lg';
  if (n === 11) return 'text-base';
  if (n === 12) return 'text-[15px]';
  if (n <= 14) return 'text-[13px]';
  return 'text-xs';
};

// Font size (px) for the amount inside the limit circle: the longer the text, the smaller, so it always fits.
export const circleFontPx = (text) => {
  const n = Math.max(String(text).length, 1);
  return Math.max(13, Math.min(32, Math.floor(136 / (n * 0.62))));
};

// How full the limit circle is, 0 to 1: the share of the monthly limit still left. Empty when over or with no limit.
export const circleFill = (s) => (s.state === 'limit' && s.limit > 0 ? Math.max(0, Math.min(1, s.left / s.limit)) : 0);
