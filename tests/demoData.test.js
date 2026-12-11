import { describe, expect, it } from 'vitest';
import { buildDemoData } from '../src/lib/demoData.js';

// Fixed dates, including awkward ones: start of a year, a 31-day month, the end of February.
const NOWS = [new Date(2026, 11, 10, 20, 30), new Date(2027, 0, 5, 9, 0), new Date(2026, 2, 31, 23, 0), new Date(2028, 1, 29, 12, 0)];

describe.each(NOWS)('demo data at %s', (now) => {
  const { docs, counts } = buildDemoData({ uid: 'u1', now });
  const of = (col) => docs.filter((d) => d.col === col);

  it('marks every document as demo and owned', () => {
    expect(docs.every((d) => d.data.demo === true && d.data.userId === 'u1')).toBe(true);
  });
  it('has unique ids', () => {
    expect(new Set(docs.map((d) => `${d.col}/${d.id}`)).size).toBe(docs.length);
  });
  it('has a realistic volume: about 360 expenses over two months', () => {
    expect(counts.expenses).toBeGreaterThan(330);
    expect(counts.expenses).toBeLessThan(420);
  });
  it('has only positive amounts and valid dates', () => {
    [...of('expenses'), ...of('incomes'), ...of('transactions')].forEach((d) => {
      expect(d.data.amount).toBeGreaterThan(0);
      expect(Number.isNaN(new Date(d.data.date).getTime())).toBe(false);
    });
  });
  it('keeps every person balance equal to the sum of their entries outside Trash', () => {
    of('people').forEach((p) => {
      const sum = of('transactions')
        .filter((t) => t.data.personId === p.id && !t.data.deletedAt)
        .reduce((s, t) => s + (t.data.type === 'lend' ? t.data.amount : -t.data.amount), 0);
      expect(p.data.totalBalance).toBeCloseTo(sum, 2);
    });
  });
  it('includes the planned edge cases', () => {
    const ex = of('expenses').map((d) => d.data);
    expect(ex.some((e) => e.amount === 85000)).toBe(true);
    expect(ex.some((e) => e.amount === 1)).toBe(true);
    expect(ex.some((e) => e.note.length > 120)).toBe(true);
    expect(ex.some((e) => e.categoryName !== e.categoryName.trim())).toBe(true);
    expect(ex.some((e) => e.categoryId === 'default-0')).toBe(true);
    expect(ex.some((e) => e.paymentMethod === undefined)).toBe(true);
    expect(ex.filter((e) => e.deletedAt)).toHaveLength(3);
    expect(ex.filter((e) => new Date(e.date) > now).length).toBeGreaterThanOrEqual(2);
  });
  it('has people in every state and an entry in Trash', () => {
    const balances = of('people').map((p) => p.data.totalBalance);
    expect(balances.some((b) => b > 0)).toBe(true);
    expect(balances.some((b) => b < 0)).toBe(true);
    expect(balances.some((b) => b === 0)).toBe(true);
    expect(of('transactions').some((t) => t.data.deletedAt)).toBe(true);
  });
  it('has bills that are overdue, due soon, far away and automatic', () => {
    const rules = of('recurring').map((d) => d.data);
    const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect(rules.some((r) => r.nextDate < ymd(now) && !r.autoAdd)).toBe(true);
    expect(rules.some((r) => r.autoAdd && r.nextDate < ymd(now))).toBe(true);
    expect(rules.some((r) => r.frequency === 'yearly')).toBe(true);
    expect(rules.some((r) => r.anchorDay === 31)).toBe(true);
  });
  it('has budgets that point at categories which exist', () => {
    const catIds = new Set(of('categories').map((c) => c.id));
    of('categoryBudgets').forEach((b) => expect(catIds.has(b.data.categoryId)).toBe(true));
  });
  it('is the same every time', () => {
    expect(buildDemoData({ uid: 'u1', now }).docs).toEqual(docs);
  });
});

describe('demo data with an existing budget', () => {
  it('does not add a second budget for a category that already has one', () => {
    const { docs } = buildDemoData({ uid: 'u1', budgetNames: [' food '] });
    const names = docs.filter((d) => d.col === 'categoryBudgets').map((d) => d.data.categoryName);
    expect(names).not.toContain('Food');
    expect(names).toContain('Travel');
  });
});

describe('demo data with existing categories', () => {
  it('reuses categories by name instead of creating duplicates', () => {
    const { docs } = buildDemoData({ uid: 'u1', categories: [{ id: 'real-food', name: 'Food', colorHex: '#111111' }] });
    expect(docs.filter((d) => d.col === 'categories' && d.data.name === 'Food')).toHaveLength(0);
    expect(docs.some((d) => d.col === 'expenses' && d.data.categoryId === 'real-food')).toBe(true);
  });
});
