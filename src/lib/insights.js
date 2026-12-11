import { addDays } from './quickAdd.js';

// Pure helpers for the Insights screen. A window is { start, end } with `end` exclusive.
// Only entries dated up to `now` count as spent (same rule as Home).

const DAY = 86400000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayDiff = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / DAY);
const fmt = (d, o) => d.toLocaleDateString('en-IN', o);

export const entriesIn = (list, start, end, now = new Date()) =>
  list.filter((e) => {
    const d = new Date(e.date);
    return d >= start && d < end && d <= now;
  });

const sum = (list) => Math.round(list.reduce((s, e) => s + e.amount, 0) * 100) / 100;

export const windowDays = (win) => dayDiff(win.start, win.end);

// Calendar days of the window that have started (including today), at least 1.
export const elapsedDays = (win, now = new Date()) => {
  const last = now < win.end ? now : addDays(win.end, -1);
  return Math.max(1, Math.min(windowDays(win), dayDiff(win.start, last) + 1));
};

// The window before this one: previous month / year, or the same number of days before a week or custom range.
export const previousWindow = (type, win) => {
  if (type === 'month') return { start: new Date(win.start.getFullYear(), win.start.getMonth() - 1, 1), end: win.start };
  if (type === 'year') return { start: new Date(win.start.getFullYear() - 1, 0, 1), end: win.start };
  const len = windowDays(win);
  return { start: addDays(win.start, -len), end: win.start };
};

// While a period is still running, compare it with the same number of days of the previous one.
export const comparableWindow = (prev, win, now = new Date()) => {
  if (now >= win.end) return { ...prev, partial: false };
  const end = addDays(prev.start, elapsedDays(win, now));
  return { start: prev.start, end: end < prev.end ? end : prev.end, partial: true };
};

export const totals = (expenses, incomes, win, now = new Date()) => {
  const out = sum(entriesIn(expenses, win.start, win.end, now));
  const inn = sum(entriesIn(incomes, win.start, win.end, now));
  return { out, inn, net: Math.round((inn - out) * 100) / 100 };
};

// How `cur` differs from `prev`. pct is null when there is nothing to compare with.
export const compare = (cur, prev) => {
  const diff = Math.round((cur - prev) * 100) / 100;
  return { diff, pct: prev > 0 ? Math.sign(diff) * Math.round((Math.abs(diff) / prev) * 100) : null, dir: diff > 0 ? 'up' : diff < 0 ? 'down' : 'same', hasPrev: prev > 0 };
};

export const prevLabel = (type, prevWin, partial) => {
  const same = partial ? 'the same days of ' : '';
  if (type === 'month') return `${same}${fmt(prevWin.start, { month: 'long' })}`;
  if (type === 'year') return `${same}${prevWin.start.getFullYear()}`;
  if (type === 'week') return `${same}last week`;
  return `${same}the ${windowDays(prevWin)} days before`;
};

export const categoryBreakdown = (expenses) => {
  const map = new Map();
  expenses.forEach((e) => {
    const key = e.categoryName ?? e.categoryId ?? 'none';
    const cur = map.get(key) || { id: key, name: e.categoryName || 'Other', colorHex: e.colorHex || '#94A3B8', amount: 0, count: 0 };
    cur.amount += e.amount; cur.count += 1;
    map.set(key, cur);
  });
  const total = [...map.values()].reduce((s, c) => s + c.amount, 0);
  return [...map.values()]
    .map((c) => ({ ...c, amount: Math.round(c.amount * 100) / 100, pct: total > 0 ? Math.round((c.amount / total) * 100) : 0 }))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
};

// Keep the biggest `max` categories and fold the rest into one "Other" row.
export const topCategories = (list, max = 6) => {
  if (list.length <= max) return list;
  const head = list.slice(0, max - 1);
  const rest = list.slice(max - 1);
  const amount = Math.round(rest.reduce((s, c) => s + c.amount, 0) * 100) / 100;
  const total = list.reduce((s, c) => s + c.amount, 0);
  return [...head, { id: '__other', name: `Other (${rest.length})`, colorHex: '#94A3B8', amount, count: rest.reduce((s, c) => s + c.count, 0), pct: total > 0 ? Math.round((amount / total) * 100) : 0 }];
};

// Day bars for up to a month, 7-day bars up to about four months, calendar-month bars beyond that.
export const granularity = (win) => {
  const days = windowDays(win);
  return days <= 31 ? 'day' : days <= 126 ? 'week' : 'month';
};

export const buckets = (win, type) => {
  const g = granularity(win);
  const out = [];
  if (g === 'day') {
    for (let i = 0; i < windowDays(win); i += 1) {
      const start = addDays(win.start, i);
      out.push({ start, end: addDays(start, 1), label: type === 'week' ? fmt(start, { weekday: 'short' }) : String(start.getDate()), full: fmt(start, { weekday: 'short', day: 'numeric', month: 'short' }) });
    }
  } else if (g === 'week') {
    for (let s = win.start; s < win.end; s = addDays(s, 7)) {
      const end = addDays(s, 7) < win.end ? addDays(s, 7) : win.end;
      out.push({ start: s, end, label: fmt(s, { day: 'numeric', month: 'short' }), full: `${fmt(s, { day: 'numeric', month: 'short' })} to ${fmt(addDays(end, -1), { day: 'numeric', month: 'short' })}` });
    }
  } else {
    const multiYear = windowDays(win) > 366;
    let s = win.start;
    while (s < win.end) {
      const next = new Date(s.getFullYear(), s.getMonth() + 1, 1);
      const end = next < win.end ? next : win.end;
      out.push({ start: s, end, label: fmt(s, multiYear ? { month: 'short', year: '2-digit' } : { month: 'short' }), full: fmt(s, { month: 'long', year: 'numeric' }) });
      s = end;
    }
  }
  return out;
};

export const series = (expenses, win, type, now = new Date()) => {
  const bs = buckets(win, type).map((b) => ({ ...b, amount: 0, future: b.start > now }));
  entriesIn(expenses, win.start, win.end, now).forEach((e) => {
    const d = new Date(e.date);
    const b = bs.find((x) => d >= x.start && d < x.end);
    if (b) b.amount += e.amount;
  });
  return bs.map((b) => ({ ...b, amount: Math.round(b.amount * 100) / 100 }));
};

export const highlights = (expenses, bars, win, now = new Date()) => {
  const list = entriesIn(expenses, win.start, win.end, now);
  const total = sum(list);
  const top = bars.reduce((best, b) => (b.amount > (best?.amount ?? 0) ? b : best), null);
  const biggest = list.reduce((best, e) => (e.amount > (best?.amount ?? 0) ? e : best), null);
  return { perDay: Math.round(total / elapsedDays(win, now)), top, biggest, count: list.length };
};

export const sourceBreakdown = (incomes) => {
  const map = new Map();
  incomes.forEach((i) => {
    const key = i.sourceId ?? i.sourceName ?? 'none';
    const cur = map.get(key) || { id: key, name: i.sourceName || 'Money in', colorHex: i.colorHex || '#10B981', amount: 0 };
    cur.amount += i.amount;
    map.set(key, cur);
  });
  return [...map.values()].map((c) => ({ ...c, amount: Math.round(c.amount * 100) / 100 })).sort((a, b) => b.amount - a.amount);
};

export const BARS_TITLE = { day: 'Spending by day', week: 'Spending by week', month: 'Spending by month' };
