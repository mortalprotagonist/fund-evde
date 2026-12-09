import { localDateStr, addDays } from './quickAdd.js';

// Balance > 0: they owe you. Balance < 0: you owe them. Money is rounded to paise to hide float noise.
export const roundMoney = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const personStatus = (balance) => {
  const b = roundMoney(balance);
  return b > 0 ? 'owes-you' : b < 0 ? 'you-owe' : 'settled';
};

export const netSummary = (people) => {
  const lent = roundMoney(people.reduce((s, p) => s + Math.max(0, roundMoney(p.totalBalance)), 0));
  const owed = roundMoney(people.reduce((s, p) => s + Math.max(0, -roundMoney(p.totalBalance)), 0));
  return { lent, owed, net: roundMoney(lent - owed) };
};

export const PEOPLE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'owes-you', label: 'Owe you' },
  { key: 'you-owe', label: 'You owe' },
  { key: 'settled', label: 'Settled' },
];

// Filter by status and (optional) name search. Biggest open balances first, settled people last.
export const visiblePeople = (people, filter = 'all', search = '') => {
  const q = search.trim().toLowerCase();
  return people
    .filter((p) => (filter === 'all' || personStatus(p.totalBalance) === filter)
      && (!q || (p.name || '').toLowerCase().includes(q)))
    .sort((a, b) => {
      const sa = personStatus(a.totalBalance) === 'settled';
      const sb = personStatus(b.totalBalance) === 'settled';
      if (sa !== sb) return sa ? 1 : -1;
      return Math.abs(roundMoney(b.totalBalance)) - Math.abs(roundMoney(a.totalBalance))
        || (a.name || '').localeCompare(b.name || '');
    });
};

export const statusCounts = (people) => {
  const c = { all: people.length, 'owes-you': 0, 'you-owe': 0, settled: 0 };
  people.forEach((p) => { c[personStatus(p.totalBalance)] += 1; });
  return c;
};

// personId -> ISO date of the most recent transaction.
export const lastActivity = (transactions) => {
  const map = new Map();
  transactions.forEach((t) => {
    const cur = map.get(t.personId);
    if (!cur || new Date(t.date) > new Date(cur)) map.set(t.personId, t.date);
  });
  return map;
};

export const agoLabel = (iso, now = new Date()) => {
  const days = Math.round((new Date(localDateStr(now) + 'T12:00:00') - new Date(localDateStr(new Date(iso)) + 'T12:00:00')) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
};

const signed = (t) => (t.type === 'lend' ? t.amount : -t.amount);

export const isSettlement = (t) => Boolean(t.isSettlement) || /repayment|settle/i.test(t.note || '');

// Newest first, each row carries the running balance right after it (computed oldest to newest).
export const timeline = (transactions) => {
  const asc = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date) || String(a.id).localeCompare(String(b.id)));
  let run = 0;
  const rows = asc.map((t) => {
    run = roundMoney(run + signed(t));
    return { ...t, balanceAfter: run, settlement: isSettlement(t) };
  });
  return rows.reverse();
};

export const rowTitle = (t) => {
  if (isSettlement(t)) return t.type === 'owe' ? 'They paid you back' : 'You paid them back';
  return t.type === 'lend' ? 'You lent' : 'You borrowed';
};

// A repayment moves the balance toward zero: if they owe you, it is an "owe"-type entry, and vice versa.
export const settleType = (balance) => (balance > 0 ? 'owe' : 'lend');

export const settleNote = (balance) => (balance > 0 ? 'Received repayment' : 'Paid repayment');

// Validates a settle amount: positive and not more than what is open.
export const settleCheck = (amount, balance) => {
  const open = Math.abs(roundMoney(balance));
  const v = roundMoney(amount);
  if (!(v > 0)) return { ok: false, value: 0, reason: '' };
  if (v > open) return { ok: false, value: v, reason: 'over' };
  return { ok: true, value: v, reason: '' };
};

export const reminderText = (person) => {
  const amount = Math.abs(roundMoney(person.totalBalance)).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return `Hi ${person.name}, a friendly reminder about the ₹${amount} you owe me. Let me know when you can settle it!`;
};

export { addDays };
