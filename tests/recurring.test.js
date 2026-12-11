import { describe, expect, it } from 'vitest';
import { ONCE_DONE, dueLabel, dueOccurrences, dueSoon, nextOccurrence, totalDue } from '../src/lib/recurring.js';

describe('nextOccurrence', () => {
  it('keeps a month-end bill on its anchor day', () => {
    expect(nextOccurrence('2026-01-31', 'monthly', 31)).toBe('2026-02-28');
    expect(nextOccurrence('2026-02-28', 'monthly', 31)).toBe('2026-03-31');
  });
  it('rolls over the year', () => {
    expect(nextOccurrence('2026-12-15', 'monthly', 15)).toBe('2027-01-15');
    expect(nextOccurrence('2026-12-28', 'weekly')).toBe('2027-01-04');
  });
  it('handles 29 February for yearly bills', () => {
    expect(nextOccurrence('2024-02-29', 'yearly', 29)).toBe('2025-02-28');
  });
});

describe('dueOccurrences', () => {
  it('lists every missed date and the next one', () => {
    const r = { nextDate: '2026-11-10', frequency: 'monthly', anchorDay: 10 };
    expect(dueOccurrences(r, '2026-12-10')).toEqual({ dates: ['2026-11-10', '2026-12-10'], next: '2027-01-10', skipped: 0 });
  });
  it('lists nothing when not yet due', () => {
    const r = { nextDate: '2026-12-11', frequency: 'monthly', anchorDay: 11 };
    expect(dueOccurrences(r, '2026-12-10').dates).toHaveLength(0);
  });
  it('caps a bill ignored for years instead of flooding', () => {
    const o = dueOccurrences({ nextDate: '2020-01-01', frequency: 'weekly' }, '2026-12-10');
    expect(o.dates).toHaveLength(12);
    expect(o.skipped).toBeGreaterThan(200);
    expect(o.next > '2026-12-10').toBe(true);
  });
});

describe('one-time bills', () => {
  it('has no real next date after being paid', () => {
    expect(nextOccurrence('2026-12-21', 'once')).toBe(ONCE_DONE);
  });
  it('is due once, then never again', () => {
    const r = { nextDate: '2026-12-21', frequency: 'once' };
    expect(dueOccurrences(r, '2026-12-20').dates).toEqual([]);
    expect(dueOccurrences(r, '2026-12-22').dates).toEqual(['2026-12-21']);
    expect(totalDue([r], '2026-12-10', 30)).toBe(0);
    expect(totalDue([{ ...r, amount: 1250 }], '2026-12-10', 30)).toBe(1250);
  });
});

describe('labels and totals', () => {
  it('labels due dates', () => {
    expect(dueLabel('2026-12-08', '2026-12-10')).toEqual({ text: 'Overdue by 2 days', tone: 'late' });
    expect(dueLabel('2026-12-10', '2026-12-10').text).toBe('Due today');
    expect(dueLabel('2026-12-11', '2026-12-10').text).toBe('Due tomorrow');
    expect(dueLabel('2026-12-14', '2026-12-10').text).toBe('In 4 days');
    expect(dueLabel('2026-12-25', '2026-12-10').text).toBe('25 Dec');
  });
  it('totals every occurrence in the window', () => {
    expect(totalDue([{ nextDate: '2026-12-12', frequency: 'weekly', amount: 50 }], '2026-12-10', 30)).toBe(250);
  });
  it('dueSoon skips automatic bills and far-away ones', () => {
    const rules = [
      { name: 'a', nextDate: '2026-12-20', autoAdd: false },
      { name: 'b', nextDate: '2026-12-11', autoAdd: true },
      { name: 'c', nextDate: '2026-12-12', autoAdd: false },
    ];
    expect(dueSoon(rules, '2026-12-10', 3).map((r) => r.name)).toEqual(['c']);
  });
});
