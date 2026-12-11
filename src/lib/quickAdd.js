// Pure helpers for the quick-add sheet (and Home's "Log it again" row in step 3).

const pad = (n) => String(n).padStart(2, '0');

// YYYY-MM-DD in the user's LOCAL time zone (toISOString() would give the UTC date).
export const localDateStr = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (d, n) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

// Today keeps the real time so same-day entries sort correctly; other days use local noon,
// which stays on the same calendar day in every time zone.
export const dateStrToISO = (dateStr) =>
  dateStr === localDateStr() ? new Date().toISOString() : new Date(`${dateStr}T12:00:00`).toISOString();

// Items ordered by how often they appear in `entries` (most used first); ties keep original order.
export const sortByUsage = (items, entries, idOf) => {
  const counts = new Map();
  entries.forEach((e) => counts.set(idOf(e), (counts.get(idOf(e)) || 0) + 1));
  return items
    .map((item, index) => ({ item, index, n: counts.get(item.id) || 0 }))
    .sort((a, b) => b.n - a.n || a.index - b.index)
    .map((x) => x.item);
};

// The entries people repeat most (same category and amount), newest first as the tie-break.
// `expenses` must already be sorted newest first.
export const recentRepeats = (expenses, limit = 3, window = 60) => {
  const groups = new Map();
  expenses.slice(0, window).forEach((e) => {
    const key = `${e.categoryId}|${e.amount}`;
    const g = groups.get(key);
    if (g) g.count += 1;
    else groups.set(key, { count: 1, entry: e });
  });
  return [...groups.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ entry }) => ({
      categoryId: entry.categoryId,
      categoryName: entry.categoryName,
      colorHex: entry.colorHex,
      amount: entry.amount,
      note: entry.note || '',
      paymentMethod: entry.paymentMethod || 'In Hand',
    }));
};

// Keep digits and a single dot, at most 2 decimals.
export const cleanAmount = (raw) => {
  const v = raw.replace(/[^0-9.]/g, '');
  const [whole, ...rest] = v.split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
};

// "Hide amounts" (Settings) masks every amount shown through formatInr. Set once by the app shell.
let amountsHidden = false;
export const setAmountsHidden = (v) => { amountsHidden = Boolean(v); };
export const formatInr = (n) => (amountsHidden
  ? '₹•••'
  : `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`);

// Short form for small tiles: ₹99,999 stays as is; ₹5,00,000 becomes ₹5L; ₹1,25,00,000 becomes ₹1.25Cr.
export const compactInr = (n) => {
  const v = Math.abs(Number(n));
  if (amountsHidden || !Number.isFinite(v) || v < 100000) return formatInr(n);
  const trim = (x) => String(Math.round(x * 100) / 100);
  return `${n < 0 ? '-' : ''}₹${v >= 10000000 ? `${trim(v / 10000000)}Cr` : `${trim(v / 100000)}L`}`;
};
