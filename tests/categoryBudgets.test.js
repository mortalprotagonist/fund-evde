import { describe, expect, it } from 'vitest';
import { budgetRows, budgetSummary, categoryImpact, needsAttention } from '../src/lib/categoryBudgets.js';

const now = new Date(2026, 11, 10, 15, 0, 0);
const day = (d, mo = 11) => new Date(2026, mo, d, 12).toISOString();
const expenses = [
  { amount: 2000, categoryName: 'Food', date: day(2) },
  { amount: 600, categoryName: ' food ', date: day(9) },
  { amount: 900, categoryName: 'Travel', date: day(5) },
  { amount: 5000, categoryName: 'Food', date: day(20) },      // future: not counted
  { amount: 777, categoryName: 'Food', date: day(28, 10) },   // last month: not counted
  { amount: 300, categoryName: 'Fun', date: day(3) },         // no budget
];

describe('budgetRows', () => {
  const rows = budgetRows([
    { id: 'a', categoryName: 'Food', amount: 3000 },
    { id: 'b', categoryName: 'Travel', amount: 1000 },
    { id: 'c', categoryName: 'Rent', amount: 8000 },
    { id: 'z', categoryName: 'Zero', amount: 0 },
  ], expenses, now);

  it('ignores zero budgets and sorts most used first', () => {
    expect(rows.map((r) => r.name)).toEqual(['Travel', 'Food', 'Rent']);
  });
  it('matches category names ignoring case and spaces, and skips future and old entries', () => {
    expect(rows[1].spent).toBe(2600);
  });
  it('flags near and ok', () => {
    expect(rows.map((r) => r.state)).toEqual(['near', 'near', 'ok']);
  });
  it('flags over, with the bar capped', () => {
    const r = budgetRows([{ id: 'a', categoryName: 'Food', amount: 2000 }], expenses, now)[0];
    expect(r).toMatchObject({ state: 'over', over: 600, barPct: 100, pct: 130 });
  });
  it('is not "over" exactly at the limit', () => {
    expect(budgetRows([{ id: 'a', categoryName: 'Food', amount: 2600 }], expenses, now)[0].state).toBe('near');
  });
  it('needsAttention keeps near and over', () => {
    expect(needsAttention(rows)).toHaveLength(2);
  });
});

describe('budgetSummary', () => {
  const rows = budgetRows([{ id: 'a', categoryName: 'Food', amount: 3000 }, { id: 'b', categoryName: 'Travel', amount: 1000 }], expenses, now);
  it('reports unbudgeted spending and the unassigned part of the limit', () => {
    expect(budgetSummary(rows, expenses, 6000, now)).toMatchObject({ budgeted: 4000, unbudgetedSpent: 300, exceedsLimit: false, unassigned: 2000 });
  });
  it('flags budgets above the monthly limit', () => {
    expect(budgetSummary(rows, expenses, 3500, now)).toMatchObject({ exceedsLimit: true, unassigned: 0 });
  });
  it('has no opinion when there is no monthly limit', () => {
    expect(budgetSummary(rows, expenses, 0, now)).toMatchObject({ exceedsLimit: false, unassigned: 0 });
  });
});

describe('categoryImpact', () => {
  const budgets = [{ id: 'a', categoryName: 'Food', amount: 3000 }];
  it('counts entries by name (ignoring case and spaces) and finds the budget', () => {
    const r = categoryImpact(' FOOD ', expenses, budgets);
    expect(r.count).toBe(4);
    expect(r.total).toBe(8377);
    expect(r.budget.id).toBe('a');
  });
  it('handles a category with no entries and no budget', () => {
    expect(categoryImpact('Rent', expenses, budgets)).toEqual({ count: 0, total: 0, budget: null });
  });
});
