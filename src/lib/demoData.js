// Demo data for testing. Everything made here carries `demo: true`, so it can be removed again without touching real data.
// Pure: builds the documents only (see demoSeed.js for writing them). Fixed seed, so the same data comes out every time,
// shifted to "today". It covers ~2 months (about 360 expenses) plus deliberate edge cases.
import { localDateStr } from './quickAdd.js';

export const DEMO_COLLECTIONS = ['expenses', 'incomes', 'people', 'transactions', 'recurring', 'categoryBudgets', 'categories', 'incomeSources'];

const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const CATS = [
  { name: 'Food', colorHex: '#4F46E5', weight: 0.4, min: 40, max: 450, notes: ['Lunch', 'Groceries', 'Tea and snacks', 'Biryani', 'Swiggy order', 'Breakfast', 'Dinner with friends', ''] },
  { name: 'Travel', colorHex: '#0891B2', weight: 0.15, min: 20, max: 600, notes: ['Auto', 'Bus pass', 'Metro', 'Petrol', 'Cab to station', ''] },
  { name: 'Entertainment', colorHex: '#D946EF', weight: 0.09, min: 99, max: 800, notes: ['Movie', 'Spotify', 'Games', 'Cricket match', ''] },
  { name: 'Shopping', colorHex: '#F59E0B', weight: 0.09, min: 199, max: 2500, notes: ['T-shirt', 'Headphones', 'Notebook and pens', 'Shoes', ''] },
  { name: 'Health', colorHex: '#059669', weight: 0.05, min: 50, max: 900, notes: ['Pharmacy', 'Doctor visit', 'Vitamins', ''] },
  { name: 'Bills', colorHex: '#EF4444', weight: 0.07, min: 199, max: 1800, notes: ['Mobile recharge', 'Wifi', 'Electricity', 'Water', ''] },
];
const METHODS = ['In Hand', 'UPI', 'UPI', 'UPI', 'Card', 'Bank Transfer'];
const key = (s) => String(s || '').trim().toLowerCase();
const slug = (s) => key(s).replace(/[^a-z0-9]+/g, '-');

// existing: { categories, incomeSources } already in the account are reused by name; budgetNames are categories that already have a budget.
export const buildDemoData = ({ uid, now = new Date(), categories = [], incomeSources = [], budgetNames = [] }) => {
  const rng = mulberry32(20261210);
  const docs = [];
  const add = (col, id, data) => docs.push({ col, id, data: { ...data, userId: uid, demo: true } });
  const Y = now.getFullYear();
  const M = now.getMonth();
  const D = now.getDate();
  const at = (offset, h = 12, mi = 0) => {
    const d = new Date(Y, M, D + offset, h, mi, 0);
    return d > now && offset <= 0 ? now.toISOString() : d.toISOString();
  };
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const money = (min, max) => Math.round(min + rng() * (max - min));

  // Categories and sources: reuse what the account has, create the rest.
  const catCache = new Map();
  const cat = (name, colorHex = '#64748B') => {
    const k = key(name);
    if (catCache.has(k)) return catCache.get(k);
    const found = categories.find((c) => key(c.name) === k);
    let c;
    if (found) c = { id: found.id, name: found.name, colorHex: found.colorHex };
    else {
      c = { id: `demo_cat_${slug(name)}`, name, colorHex };
      add('categories', c.id, { name, colorHex });
    }
    catCache.set(k, c);
    return c;
  };
  const srcCache = new Map();
  const src = (name, colorHex = '#10B981') => {
    const k = key(name);
    if (srcCache.has(k)) return srcCache.get(k);
    const found = incomeSources.find((s) => key(s.name) === k);
    let s;
    if (found) s = { id: found.id, name: found.name, colorHex: found.colorHex };
    else {
      s = { id: `demo_src_${slug(name)}`, name, colorHex };
      add('incomeSources', s.id, { name, colorHex });
    }
    srcCache.set(k, s);
    return s;
  };

  let n = 0;
  const expense = (c, amount, date, note = '', extra = {}) => {
    n += 1;
    add('expenses', `demo_exp_${String(n).padStart(4, '0')}`, {
      amount, note, categoryId: c.id, categoryName: extra.categoryName ?? c.name, colorHex: c.colorHex,
      ...(extra.paymentMethod === null ? {} : { paymentMethod: extra.paymentMethod === undefined ? pick(METHODS) : extra.paymentMethod }),
      date,
      ...(extra.deletedAt ? { deletedAt: extra.deletedAt } : {}),
    });
  };

  // About 5-6 everyday expenses a day for the last 62 days.
  for (let offset = -61; offset <= 0; offset += 1) {
    const count = 3 + Math.floor(rng() * 6);
    for (let i = 0; i < count; i += 1) {
      let roll = rng();
      const def = CATS.find((c) => (roll -= c.weight) < 0) || CATS[0];
      expense(cat(def.name, def.colorHex), money(def.min, def.max), at(offset, 8 + Math.floor(rng() * 13), Math.floor(rng() * 60)), pick(def.notes));
    }
  }
  const food = cat('Food', '#4F46E5');
  const shopping = cat('Shopping', '#F59E0B');
  const rent = cat('Rent', '#059669');
  const fun = cat('Entertainment', '#D946EF');
  const bills = cat('Bills', '#EF4444');
  const health = cat('Health', '#059669');

  // Rent on the 1st of this month and last month.
  expense(rent, 8000, new Date(Y, M, 1, 9, 0).toISOString(), 'Rent', { paymentMethod: 'Bank Transfer' });
  expense(rent, 8000, new Date(Y, M - 1, 1, 9, 0).toISOString(), 'Rent', { paymentMethod: 'Bank Transfer' });

  // ---- Edge cases ----
  expense(shopping, 85000, at(-20, 15), 'Laptop', { paymentMethod: 'Card' });                               // very large amount
  expense(food, 1, at(-3, 10), 'One rupee test');                                                          // tiny amount
  expense(food, 149.75, at(-4, 13), 'Decimal amount');                                                     // paise
  expense(food, 320, at(-6, 14), 'A very long note that goes on and on to test how the rows wrap on a small phone screen: dinner, dessert, tip, parking, snacks for tomorrow and more 🍛🍰', { paymentMethod: 'UPI' });
  expense(food, 275, at(-7, 12), 'Category name with spaces and capitals', { categoryName: '  FOOD ' });   // name matching
  expense(food, 180, at(-8, 12), 'Entry from before categories were stored', { paymentMethod: 'UPI' });
  docs[docs.length - 1].data.categoryId = 'default-0';                                                      // old built-in id
  expense(food, 90, at(-9, 12), '', { paymentMethod: null });                                          // no note, no payment method
  expense(fun, 640, new Date(Y, M, 1, 0, 1).toISOString(), 'Just after midnight on the 1st');             // month boundary
  expense(fun, 510, new Date(Y, M, 0, 23, 59).toISOString(), 'Just before midnight, last day of last month');
  for (let i = 0; i < 7; i += 1) expense(food, 60 + i * 10, at(-5, 8 + i * 2, 5), `Busy day entry ${i + 1}`);  // many on one day
  expense(fun, 1500, new Date(Y, M, D + 1, 12).toISOString(), 'Concert ticket (tomorrow)');                 // future
  expense(shopping, 3000, new Date(Y, M, D + 10, 12).toISOString(), 'Trip advance (in 10 days)');
  const daysAgo = (d) => new Date(Y, M, D - d, 12).toISOString();
  expense(food, 250, at(-3, 11), 'Trashed 2 days ago', { deletedAt: daysAgo(2) });
  expense(food, 410, at(-33, 11), 'Trashed 29 days ago (about to expire)', { deletedAt: daysAgo(29) });
  expense(food, 120, at(-40, 11), 'Trashed 31 days ago (removed on next load)', { deletedAt: daysAgo(31) });
  expense(bills, 1150, at(-2, 10), 'Electricity', { paymentMethod: 'UPI' });
  expense(health, 2200, at(-14, 10), 'Dental checkup', { paymentMethod: 'Card' });

  // ---- Money in ----
  let ni = 0;
  const income = (source, amount, date, note = '', extra = {}) => {
    ni += 1;
    add('incomes', `demo_inc_${String(ni).padStart(3, '0')}`, {
      amount, note, sourceId: source.id, sourceName: source.name, colorHex: source.colorHex, paymentMethod: 'Bank Transfer', date,
      ...(extra.deletedAt ? { deletedAt: extra.deletedAt } : {}),
    });
  };
  const stipend = src('Salary / Stipend', '#10B981');
  income(stipend, 15000, new Date(Y, M, 1, 10).toISOString(), 'Monthly stipend');
  income(stipend, 15000, new Date(Y, M - 1, 1, 10).toISOString(), 'Monthly stipend');
  income(src('Freelance', '#6366F1'), 4500, at(-12, 16), 'Logo design');
  income(src('Pocket Money', '#EC4899'), 2000, at(-30, 18), 'From home');
  income(src('Scholarship', '#8B5CF6'), 6000, new Date(Y, M, D + 3, 12).toISOString(), 'Scholarship (in 3 days)'); // future
  income(src('Gift / Other', '#64748B'), 500, at(-10, 12), 'Trashed gift', { deletedAt: daysAgo(1) });

  // ---- People and their entries (balance = sum of entries that are not in Trash) ----
  const people = [];
  const person = (slugName, name) => { const p = { id: `demo_person_${slugName}`, name, total: 0, txs: [] }; people.push(p); return p; };
  let nt = 0;
  const tx = (p, type, amount, date, note = '', extra = {}) => {
    nt += 1;
    const deleted = Boolean(extra.deletedAt);
    if (!deleted) p.total += type === 'lend' ? amount : -amount;
    add('transactions', `demo_tx_${String(nt).padStart(3, '0')}`, {
      personId: p.id, type, amount, note, date,
      ...(extra.isSettlement ? { isSettlement: true } : {}),
      ...(deleted ? { deletedAt: extra.deletedAt } : {}),
    });
  };
  const asha = person('asha', 'Asha');            // fully repaid in two parts -> settled
  tx(asha, 'lend', 5000, at(-50, 11), 'Laptop repair');
  tx(asha, 'owe', 2000, at(-30, 11), 'Received repayment', { isSettlement: true });
  tx(asha, 'owe', 3000, at(-8, 11), 'Received repayment', { isSettlement: true });
  const ravi = person('ravi', 'Ravi');            // you owe him, paid back a part
  tx(ravi, 'owe', 1200, at(-25, 19), 'Concert tickets');
  tx(ravi, 'lend', 400, at(-6, 19), 'Paid repayment', { isSettlement: true });
  const meera = person('meera', 'Meera');         // open, plus one entry in Trash
  tx(meera, 'lend', 800, at(-15, 17), 'Cab share');
  tx(meera, 'lend', 300, at(-4, 17), 'Trashed lend', { deletedAt: daysAgo(1) });
  const kiran = person('kiran', 'Kiran');         // long history, back and forth
  for (let i = 0; i < 16; i += 1) tx(kiran, i % 3 === 2 ? 'owe' : 'lend', 50 + ((i * 37) % 300), at(-58 + i * 3, 18), i % 2 ? 'Snacks' : 'Tea');
  people.forEach((p) => {
    add('people', p.id, { name: p.name, totalBalance: Math.round(p.total * 100) / 100 });
  });

  // ---- Recurring bills ----
  const iso = (offset) => localDateStr(new Date(Y, M, D + offset, 12));
  const bill = (slugName, name, c, amount, frequency, nextDate, autoAdd, anchorDay) => add('recurring', `demo_rec_${slugName}`, {
    name, amount, categoryId: c.id, categoryName: c.name, colorHex: c.colorHex, frequency, nextDate,
    anchorDay: anchorDay || Number(nextDate.slice(8, 10)), autoAdd,
  });
  bill('rent', 'Rent', rent, 8000, 'monthly', localDateStr(new Date(Y, M + 1, 1, 12)), true);         // automatic, due next month
  bill('gym', 'Gym', health, 500, 'weekly', iso(-24), true);                                            // automatic, 4 missed weeks to catch up
  bill('netflix', 'Netflix', fun, 199, 'monthly', iso(1), false);                                       // due tomorrow
  bill('electricity', 'Electricity', bills, 1150, 'monthly', iso(-3), false);                           // overdue
  bill('insurance', 'Insurance', health, 12000, 'yearly', iso(40), false);                              // far away
  bill('train', 'Train ticket', cat('Travel', '#0891B2'), 1250, 'once', iso(10), false);                  // one-time bill
  bill('phone', 'Phone plan', bills, 299, 'monthly', localDateStr(new Date(Y, M + 1, 0, 12)), false, 31); // anchored to the 31st

  // ---- Category budgets: one near, one over, two comfortable, one never used ----
  // A category that already has a real budget keeps it: a second one would show up as a duplicate.
  const hasBudget = new Set(budgetNames.map(key));
  const budget = (c, amount) => !hasBudget.has(key(c.name)) && add('categoryBudgets', `demo_cb_${slug(c.name)}`, { categoryName: c.name, categoryId: c.id, colorHex: c.colorHex, amount });
  budget(food, 12000);                      // close to the limit (about 95%)
  budget(cat('Travel', '#0891B2'), 3000);   // comfortable
  budget(fun, 1500);                        // over
  budget(health, 6000);                     // comfortable
  budget(cat('Pets', '#14B8A6'), 800);      // never used

  const counts = {};
  docs.forEach((d) => { counts[d.col] = (counts[d.col] || 0) + 1; });
  return { docs, counts, total: docs.length };
};
