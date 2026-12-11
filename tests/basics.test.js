import { describe, expect, it } from 'vitest';
import { cleanAmount, compactInr, dateStrToISO, formatInr, localDateStr, recentRepeats, setAmountsHidden, sortByUsage } from '../src/lib/quickAdd.js';
import { netSummary, personStatus, visiblePeople } from '../src/lib/people.js';
import { circleFill, circleFontPx, donutSizeClass, heroSizeClass, homeStats } from '../src/lib/homeStats.js';

describe('quick add helpers', () => {
  it('cleans amounts to digits and two decimals', () => {
    expect(cleanAmount('1a2,3.456.7')).toBe('123.45');
    expect(cleanAmount('abc')).toBe('');
  });
  it('uses the local calendar day', () => {
    expect(localDateStr(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(new Date(dateStrToISO('2026-03-04')).getDate()).toBe(4);
  });
  it('sorts by use and keeps ties in order', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(sortByUsage(items, [{ c: 'b' }, { c: 'b' }, { c: 'c' }], (e) => e.c).map((i) => i.id)).toEqual(['b', 'c', 'a']);
  });
  it('finds the most repeated entries', () => {
    const e = (amount) => ({ categoryId: 'f', categoryName: 'Food', amount });
    expect(recentRepeats([e(100), e(100), e(50)])[0].amount).toBe(100);
  });
  it('masks amounts when hidden and restores them', () => {
    expect(formatInr(1234.5)).toBe('₹1,234.5');
    setAmountsHidden(true);
    expect(formatInr(1234.5)).toBe('₹•••');
    setAmountsHidden(false);
    expect(formatInr(1234.5)).toBe('₹1,234.5');
  });
});

describe('compactInr', () => {
  it('keeps small amounts in full and shortens lakhs and crores', () => {
    expect(compactInr(99999)).toBe('₹99,999');
    expect(compactInr(500000)).toBe('₹5L');
    expect(compactInr(1250000)).toBe('₹12.5L');
    expect(compactInr(12500000)).toBe('₹1.25Cr');
  });
  it('stays masked when amounts are hidden', () => {
    setAmountsHidden(true);
    expect(compactInr(500000)).toBe('₹•••');
    setAmountsHidden(false);
  });
});

describe('people', () => {
  const people = [
    { name: 'A', totalBalance: 500 }, { name: 'B', totalBalance: -200 }, { name: 'C', totalBalance: 0 }, { name: 'D', totalBalance: 0.001 },
  ];
  it('computes the net position', () => {
    expect(netSummary(people)).toEqual({ lent: 500, owed: 200, net: 300 });
  });
  it('treats tiny float noise as settled', () => {
    expect(personStatus(0.001)).toBe('settled');
    expect(personStatus(-0.004)).toBe('settled');
  });
  it('puts settled people last and filters by search', () => {
    expect(visiblePeople(people).map((p) => p.name)).toEqual(['A', 'B', 'C', 'D']);
    expect(visiblePeople(people, 'all', 'b').map((p) => p.name)).toEqual(['B']);
  });
});

describe('homeStats', () => {
  const now = new Date(2026, 11, 10, 15, 0);
  const at = (d, mo = 11) => new Date(2026, mo, d, 12).toISOString();
  it('counts only this month up to now, and lists future entries as coming up', () => {
    const s = homeStats([
      { amount: 100, date: at(2) }, { amount: 50, date: at(30) }, { amount: 70, date: at(5, 10) },
    ], 1000, now);
    expect(s.spent).toBe(100);
    expect(s.upcoming).toHaveLength(1);
    expect(s.state).toBe('limit');
    expect(s.left).toBe(900);
  });
  it('goes over the limit', () => {
    expect(homeStats([{ amount: 1500, date: at(2) }], 1000, now)).toMatchObject({ state: 'over', over: 500, left: 0 });
  });
  it('has no limit state without a limit', () => {
    expect(homeStats([], 0, now).state).toBe('track');
  });
});

describe('heroSizeClass', () => {
  it('keeps the big size for short amounts and shrinks long ones', () => {
    expect(heroSizeClass('₹1,150')).toBe('text-[52px]');
    expect(heroSizeClass('₹4,61,485.25')).toBe('text-[34px]');
    expect(heroSizeClass('₹1,00,00,000.50 over')).toBe('text-[26px]');
  });
});

describe('donutSizeClass', () => {
  it('shrinks the donut total as it gets longer', () => {
    expect(donutSizeClass('₹1,150')).toBe('text-xl');
    expect(donutSizeClass('₹2,59,182.75')).toBe('text-[15px]');
    expect(donutSizeClass('₹1,00,00,000.50')).toBe('text-xs');
  });
});

describe('limit circle', () => {
  it('fills with the share of the limit still left, and is empty when over or without a limit', () => {
    expect(circleFill({ state: 'limit', limit: 10000, left: 2500 })).toBe(0.25);
    expect(circleFill({ state: 'over', limit: 10000, left: 0 })).toBe(0);
    expect(circleFill({ state: 'track', limit: 0, left: 0 })).toBe(0);
  });
  it('shrinks the amount text with its length, never below 13px or above 32px', () => {
    expect(circleFontPx('₹950')).toBe(32);
    expect(circleFontPx('₹4,61,485')).toBeLessThan(28);
    expect(circleFontPx('₹1,00,00,000 over')).toBeGreaterThanOrEqual(13);
  });
});
