import { localDateStr, addDays } from './quickAdd.js';

export const PAGE_SIZE = 30;
export const PAYMENT_METHODS = ['In Hand', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Other'];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const fmt = (d, opts) => d.toLocaleDateString('en-IN', opts);
const parseDay = (s) => new Date(`${s}T00:00:00`);

// The time window shown on screen. `end` is exclusive. Weeks run Monday to Sunday.
export const periodWindow = (type, offset = 0, custom = null, now = new Date()) => {
  if (type === 'week') {
    const today = startOfDay(now);
    const dow = (today.getDay() + 6) % 7;
    const start = addDays(today, -dow + offset * 7);
    const end = addDays(start, 7);
    const last = addDays(end, -1);
    const label = start.getMonth() === last.getMonth()
      ? `${start.getDate()}–${last.getDate()} ${fmt(last, { month: 'short' })}`
      : `${fmt(start, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short' })}`;
    return { start, end, label };
  }
  if (type === 'year') {
    const y = now.getFullYear() + offset;
    return { start: new Date(y, 0, 1), end: new Date(y + 1, 0, 1), label: String(y) };
  }
  if (type === 'custom' && custom?.from && custom?.to) {
    const [from, to] = custom.from <= custom.to ? [custom.from, custom.to] : [custom.to, custom.from];
    return {
      start: parseDay(from),
      end: addDays(parseDay(to), 1),
      label: `${fmt(parseDay(from), { day: 'numeric', month: 'short' })} – ${fmt(parseDay(to), { day: 'numeric', month: 'short', year: 'numeric' })}`,
    };
  }
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  return { start, end, label: fmt(start, { month: 'short', year: 'numeric' }) };
};

// One list for spending and money in.
export const toEntries = (expenses, incomes) => [
  ...expenses.map((e) => ({
    id: e.id, kind: 'expense', amount: e.amount, date: e.date, note: e.note || '',
    title: e.note || e.categoryName || 'Expense', sub: e.categoryName || 'Expense',
    refId: e.categoryId, colorHex: e.colorHex, paymentMethod: e.paymentMethod || 'In Hand', raw: e,
  })),
  ...incomes.map((i) => ({
    id: i.id, kind: 'income', amount: i.amount, date: i.date, note: i.note || '',
    title: i.note || i.sourceName || 'Money in', sub: i.sourceName || 'Money in',
    refId: i.sourceId, colorHex: i.colorHex, paymentMethod: i.paymentMethod || 'In Hand', raw: i,
  })),
];

export const defaultFilters = { type: 'all', refIds: [], payments: [], min: '', max: '', sort: 'newest' };

export const countActive = (f) =>
  (f.type !== 'all' ? 1 : 0) + (f.refIds.length ? 1 : 0) + (f.payments.length ? 1 : 0)
  + (f.min !== '' || f.max !== '' ? 1 : 0) + (f.sort !== 'newest' ? 1 : 0);

const SORTS = {
  newest: (a, b) => new Date(b.date) - new Date(a.date),
  oldest: (a, b) => new Date(a.date) - new Date(b.date),
  high: (a, b) => b.amount - a.amount,
  low: (a, b) => a.amount - b.amount,
};

export const filterEntries = (entries, win, f) => {
  const min = f.min === '' ? null : parseFloat(f.min);
  const max = f.max === '' ? null : parseFloat(f.max);
  return entries
    .filter((e) => {
      const t = new Date(e.date).getTime();
      if (win && (t < win.start.getTime() || t >= win.end.getTime())) return false;
      if (f.type !== 'all' && e.kind !== f.type) return false;
      if (f.refIds.length && !f.refIds.includes(e.refId)) return false;
      if (f.payments.length && !f.payments.includes(e.paymentMethod)) return false;
      if (min !== null && Number.isFinite(min) && e.amount < min) return false;
      if (max !== null && Number.isFinite(max) && e.amount > max) return false;
      return true;
    })
    .sort(SORTS[f.sort] || SORTS.newest);
};

export const summarize = (list) => list.reduce(
  (acc, e) => (e.kind === 'income' ? { ...acc, inn: acc.inn + e.amount } : { ...acc, out: acc.out + e.amount }),
  { out: 0, inn: 0 },
);

export const dayLabel = (iso, now = new Date()) => {
  const d = new Date(iso);
  const key = localDateStr(d);
  if (key === localDateStr(now)) return 'Today';
  if (key === localDateStr(addDays(now, -1))) return 'Yesterday';
  if (key === localDateStr(addDays(now, 1))) return 'Tomorrow';
  return fmt(d, d.getFullYear() === now.getFullYear()
    ? { weekday: 'short', day: 'numeric', month: 'short' }
    : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

// Groups by calendar day, keeping the incoming order of entries and groups.
export const groupByDay = (entries, now = new Date()) => {
  const groups = [];
  const byKey = new Map();
  entries.forEach((e) => {
    const key = localDateStr(new Date(e.date));
    let g = byKey.get(key);
    if (!g) { g = { key, label: dayLabel(e.date, now), rows: [] }; byKey.set(key, g); groups.push(g); }
    g.rows.push(e);
  });
  return groups.map((g) => ({ ...g, ...summarize(g.rows) }));
};

// Distinct categories / sources present in `entries`, most used first.
export const filterOptions = (entries, type = 'all') => {
  const map = new Map();
  entries.filter((e) => type === 'all' || e.kind === type).forEach((e) => {
    const cur = map.get(e.refId);
    if (cur) cur.n += 1; else map.set(e.refId, { id: e.refId, name: e.sub, colorHex: e.colorHex, n: 1 });
  });
  return [...map.values()].sort((a, b) => b.n - a.n);
};

// Entries dated after `now` are planned, not spent yet. Totals shown as "Spent" and "In" count only the
// entries up to now, the same rule as Home and Insights, so the numbers agree everywhere.
export const splitPlanned = (list, now = new Date()) => {
  const t = now.getTime();
  return {
    done: summarize(list.filter((e) => new Date(e.date).getTime() <= t)),
    planned: summarize(list.filter((e) => new Date(e.date).getTime() > t)),
  };
};

// The period shown on Activity and on the Insights screen lives in the page address (?p=year&o=-1&from=&to=),
// so both screens share it and Back restores it. Month, this month, is the default and writes nothing.
const PERIOD_TYPES = ['week', 'month', 'year', 'custom'];
const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

export const readPeriod = (params, today = new Date()) => {
  const p = params.get('p');
  const type = PERIOD_TYPES.includes(p) ? p : 'month';
  const offset = parseInt(params.get('o') || '0', 10) || 0;
  const from = params.get('from');
  const to = params.get('to');
  const custom = isDay(from) && isDay(to) ? { from, to } : { from: localDateStr(addDays(today, -6)), to: localDateStr(today) };
  return { type, offset, custom };
};

export const periodToParams = ({ type, offset, custom }) => {
  const out = {};
  if (type !== 'month') out.p = type;
  if (offset && type !== 'custom') out.o = String(offset);
  if (type === 'custom') { out.from = custom.from; out.to = custom.to; }
  return out;
};

// Free-text search over name, category or source, payment method and amount. Every word must match.
export const searchEntries = (entries, query) => {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return entries;
  return entries.filter((e) => {
    const hay = `${e.title} ${e.sub} ${e.note} ${e.paymentMethod} ${e.amount}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
};
