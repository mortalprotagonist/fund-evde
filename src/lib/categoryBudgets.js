// Pure helpers for category budgets (a monthly limit per category). Categories are matched by NAME,
// because entries keep a copy of the category name and older entries may carry old category ids.

export const NEAR_PCT = 85; // "nearly used up" starts here

export const nameKey = (name) => String(name || '').trim().toLowerCase();

// Spending per category for the calendar month of `now`. Entries dated after `now` are not counted yet.
export const monthSpendByCategory = (expenses, now = new Date()) => {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const map = new Map();
  let total = 0;
  expenses.forEach((e) => {
    const d = new Date(e.date);
    if (d < start || d > now) return;
    const key = nameKey(e.categoryName);
    map.set(key, (map.get(key) || 0) + e.amount);
    total += e.amount;
  });
  return { map, total };
};

// One row per budget, most used up first. state: 'ok' | 'near' | 'over'.
export const budgetRows = (budgets, expenses, now = new Date()) => {
  const { map } = monthSpendByCategory(expenses, now);
  return budgets
    .filter((b) => Number(b.amount) > 0)
    .map((b) => {
      const limit = Number(b.amount);
      const spent = Math.round((map.get(nameKey(b.categoryName)) || 0) * 100) / 100;
      const pct = Math.round((spent / limit) * 100);
      return {
        id: b.id,
        name: b.categoryName,
        colorHex: b.colorHex,
        limit,
        spent,
        left: Math.max(limit - spent, 0),
        over: Math.max(spent - limit, 0),
        pct,
        barPct: Math.min(100, pct),
        state: spent > limit ? 'over' : pct >= NEAR_PCT ? 'near' : 'ok',
      };
    })
    .sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name));
};

// Totals for the top of the budgets view.
export const budgetSummary = (rows, expenses, monthlyLimit = 0, now = new Date()) => {
  const { total } = monthSpendByCategory(expenses, now);
  const budgeted = rows.reduce((s, r) => s + r.limit, 0);
  const spentInBudgets = rows.reduce((s, r) => s + r.spent, 0);
  return {
    budgeted,
    unbudgetedSpent: Math.max(Math.round((total - spentInBudgets) * 100) / 100, 0),
    exceedsLimit: monthlyLimit > 0 && budgeted > monthlyLimit,
    // The part of the monthly limit not given to any category: room for everything else.
    unassigned: monthlyLimit > 0 ? Math.max(monthlyLimit - budgeted, 0) : 0,
  };
};

export const needsAttention = (rows) => rows.filter((r) => r.state !== 'ok');

// What deleting a category touches: its entries stay, only its budget goes. Matched by name, like budgets.
export const categoryImpact = (name, expenses, budgets) => {
  const key = nameKey(name);
  const mine = expenses.filter((e) => nameKey(e.categoryName) === key);
  return {
    count: mine.length,
    total: Math.round(mine.reduce((s, e) => s + (Number(e.amount) || 0), 0) * 100) / 100,
    budget: budgets.find((b) => nameKey(b.categoryName) === key) || null,
  };
};
