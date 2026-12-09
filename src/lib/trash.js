// Soft delete: a deleted entry keeps its data and gets a `deletedAt` ISO timestamp.
// It stays in Trash for TRASH_DAYS, then the app removes it for good.
export const TRASH_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export const isTrashed = (doc) => Boolean(doc && doc.deletedAt);

export const trashDaysLeft = (deletedAt, now = new Date()) => {
  const gone = new Date(deletedAt).getTime() + TRASH_DAYS * DAY_MS;
  return Math.max(0, Math.ceil((gone - now.getTime()) / DAY_MS));
};

export const isExpired = (deletedAt, now = new Date()) =>
  Boolean(deletedAt) && new Date(deletedAt).getTime() + TRASH_DAYS * DAY_MS <= now.getTime();

// Expenses, money-in entries and lend/borrow entries in one list, most recently deleted first.
// `people` is only needed to name the person on lend/borrow rows.
export const trashEntries = (expenses, incomes, debts = [], people = []) => [
  ...expenses.map((e) => ({
    id: e.id, kind: 'expense', amount: e.amount, date: e.date, deletedAt: e.deletedAt,
    title: e.note || e.categoryName || 'Expense', sub: e.categoryName || 'Expense', colorHex: e.colorHex,
  })),
  ...incomes.map((i) => ({
    id: i.id, kind: 'income', amount: i.amount, date: i.date, deletedAt: i.deletedAt,
    title: i.note || i.sourceName || 'Money in', sub: i.sourceName || 'Money in', colorHex: i.colorHex,
  })),
  ...debts.map((t) => {
    const who = people.find((p) => p.id === t.personId)?.name || 'Someone';
    const repayment = Boolean(t.isSettlement) || /repayment|settle/i.test(t.note || '');
    const title = repayment
      ? (t.type === 'owe' ? `${who} paid you back` : `You paid ${who} back`)
      : (t.type === 'lend' ? `You lent ${who}` : `You borrowed from ${who}`);
    return { id: t.id, kind: 'debt', amount: t.amount, date: t.date, deletedAt: t.deletedAt, title, sub: who, colorHex: null, raw: t };
  }),
].sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));

export const deletedLabel = (deletedAt, now = new Date()) => {
  const days = Math.floor((now.getTime() - new Date(deletedAt).getTime()) / DAY_MS);
  if (days <= 0) return 'Deleted today';
  return days === 1 ? 'Deleted yesterday' : `Deleted ${days} days ago`;
};
