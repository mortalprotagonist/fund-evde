// Pure helpers for recurring bills (rent, subscriptions, EMIs). Dates are local YYYY-MM-DD strings.
import { localDateStr } from './quickAdd.js';

export const FREQUENCIES = [
  { key: 'once', label: 'One time' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysInMonth = (y, m0) => new Date(y, m0 + 1, 0).getDate();

// A one-time bill has no next date after it is paid (paying deletes it); this keeps the date loops finite.
export const ONCE_DONE = '9999-12-31';

export const daysBetween = (from, to) => Math.round((parse(to) - parse(from)) / 86400000);

// The day after `dateStr` for a rule. `anchorDay` is the day of the month the bill was first due on,
// so a bill on the 31st goes Jan 31, Feb 28, Mar 31 (not drifting to the 28th for good).
export const nextOccurrence = (dateStr, freq, anchorDay) => {
  if (freq === 'once') return ONCE_DONE;
  const d = parse(dateStr);
  if (freq === 'weekly') {
    d.setDate(d.getDate() + 7);
    return localDateStr(d);
  }
  const anchor = anchorDay || d.getDate();
  const total = d.getFullYear() * 12 + d.getMonth() + (freq === 'yearly' ? 12 : 1);
  const y = Math.floor(total / 12);
  const m = total % 12;
  return localDateStr(new Date(y, m, Math.min(anchor, daysInMonth(y, m))));
};

// Every due date up to and including `today`, and the next one after it. At most `cap` dates are listed
// (a bill ignored for a very long time is caught up, not flooded); the rest are skipped.
export const dueOccurrences = (rule, today, cap = 12) => {
  const dates = [];
  let d = rule.nextDate;
  let guard = 0;
  while (d <= today && guard < 800) {
    dates.push(d);
    d = nextOccurrence(d, rule.frequency, rule.anchorDay);
    guard += 1;
  }
  return { dates: dates.slice(-cap), next: d, skipped: Math.max(0, dates.length - cap) };
};

// Due dates from the rule's next date up to `end` (inclusive), for totals.
export const occurrencesUntil = (rule, end) => {
  const out = [];
  let d = rule.nextDate;
  let guard = 0;
  while (d <= end && guard < 400) {
    out.push(d);
    d = nextOccurrence(d, rule.frequency, rule.anchorDay);
    guard += 1;
  }
  return out;
};

export const sortRules = (rules) => [...rules].sort((a, b) => a.nextDate.localeCompare(b.nextDate) || a.name.localeCompare(b.name));

// { text, tone } with tone 'late' | 'soon' | 'later'
export const dueLabel = (nextDate, today = localDateStr()) => {
  const n = daysBetween(today, nextDate);
  if (n < 0) return { text: `Overdue by ${-n} ${-n === 1 ? 'day' : 'days'}`, tone: 'late' };
  if (n === 0) return { text: 'Due today', tone: 'soon' };
  if (n === 1) return { text: 'Due tomorrow', tone: 'soon' };
  if (n <= 7) return { text: `In ${n} days`, tone: 'soon' };
  const d = parse(nextDate);
  return { text: `${d.getDate()} ${MONTHS[d.getMonth()]}`, tone: 'later' };
};

// Bills that are overdue or due within `days` days (not auto-added ones, those add themselves).
export const dueSoon = (rules, today = localDateStr(), days = 3) =>
  sortRules(rules).filter((r) => !r.autoAdd && daysBetween(today, r.nextDate) <= days);

// Last day of the month `dateStr` is in, as YYYY-MM-DD.
export const endOfMonth = (dateStr) => {
  const d = parse(dateStr);
  return localDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 0));
};

// What is still to pay this calendar month: overdue bills plus everything due up to the last day of the month.
// `count` is the number of bills with something left to pay.
export const billsLeftInMonth = (rules, today = localDateStr()) => {
  const end = endOfMonth(today);
  let total = 0;
  let count = 0;
  rules.forEach((r) => {
    const n = occurrencesUntil(r, end).length;
    if (n > 0) count += 1;
    total += n * (Number(r.amount) || 0);
  });
  return { total, count };
};

// Total of everything falling due from today up to `days` days ahead (overdue bills included once per missed date).
export const totalDue = (rules, today = localDateStr(), days = 30) => {
  const end = localDateStr(new Date(parse(today).getTime() + days * 86400000));
  return rules.reduce((sum, r) => sum + occurrencesUntil(r, end).length * (Number(r.amount) || 0), 0);
};
