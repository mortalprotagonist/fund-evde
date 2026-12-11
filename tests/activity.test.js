import { describe, expect, it } from 'vitest';
import { periodToParams, readPeriod, searchEntries, splitPlanned } from '../src/lib/activity.js';

const now = new Date(2026, 11, 10, 15, 0, 0);
const at = (d, h = 12) => new Date(2026, 11, d, h).toISOString();
const list = [
  { kind: 'expense', amount: 500, date: at(9) },
  { kind: 'expense', amount: 290, date: at(10, 9) },    // earlier today: counted
  { kind: 'expense', amount: 1500, date: at(11) },      // tomorrow: planned
  { kind: 'income', amount: 15000, date: at(2) },
  { kind: 'income', amount: 6000, date: at(13) },       // in 3 days: expected
];

describe('splitPlanned', () => {
  it('counts only entries up to now as spent and in, like Home and Insights', () => {
    const r = splitPlanned(list, now);
    expect(r.done).toEqual({ out: 790, inn: 15000 });
  });
  it('keeps later entries apart as planned', () => {
    expect(splitPlanned(list, now).planned).toEqual({ out: 1500, inn: 6000 });
  });
});

describe('period in the page address', () => {
  const today = new Date(2026, 11, 10);
  it('defaults to this month and writes nothing for it', () => {
    const p = readPeriod(new URLSearchParams(''), today);
    expect(p).toMatchObject({ type: 'month', offset: 0 });
    expect(periodToParams(p)).toEqual({});
  });
  it('round-trips year with an offset', () => {
    const p = readPeriod(new URLSearchParams('p=year&o=-1'), today);
    expect(p).toMatchObject({ type: 'year', offset: -1 });
    expect(periodToParams(p)).toEqual({ p: 'year', o: '-1' });
  });
  it('round-trips a custom range and ignores junk', () => {
    const p = readPeriod(new URLSearchParams('p=custom&from=2026-11-01&to=2026-11-15'), today);
    expect(p.custom).toEqual({ from: '2026-11-01', to: '2026-11-15' });
    expect(periodToParams(p)).toEqual({ p: 'custom', from: '2026-11-01', to: '2026-11-15' });
    expect(readPeriod(new URLSearchParams('p=banana&o=x&from=zz&to=1'), today).type).toBe('month');
  });
});

describe('searchEntries', () => {
  const entries = [
    { title: 'Netflix', sub: 'Entertainment', note: '', paymentMethod: 'UPI', amount: 649 },
    { title: 'Tv recharge', sub: 'Bills', note: '', paymentMethod: 'Card', amount: 290 },
    { title: 'Scholarship', sub: 'Scholarship', note: 'December', paymentMethod: 'Bank Transfer', amount: 6000 },
  ];
  it('matches by name, category, payment method or amount, ignoring case', () => {
    expect(searchEntries(entries, 'netflix')).toHaveLength(1);
    expect(searchEntries(entries, 'BILLS')).toHaveLength(1);
    expect(searchEntries(entries, 'upi')).toHaveLength(1);
    expect(searchEntries(entries, '290')).toHaveLength(1);
  });
  it('needs every word to match and returns everything for an empty query', () => {
    expect(searchEntries(entries, 'tv card')).toHaveLength(1);
    expect(searchEntries(entries, 'tv upi')).toHaveLength(0);
    expect(searchEntries(entries, '  ')).toHaveLength(3);
  });
});
