import { useMemo } from 'react';
import {
  entriesIn, previousWindow, comparableWindow, totals, compare, prevLabel,
  categoryBreakdown, topCategories, series, highlights, sourceBreakdown, granularity,
} from '../lib/insights';

// Everything the Activity summary and the Insights screen draw, for one period.
export const useInsightsData = (type, win, expenses, incomes) => {
  const now = useMemo(() => new Date(), []);
  return useMemo(() => {
    const t = totals(expenses, incomes, win, now);
    const prev = previousWindow(type, win);
    const cmp = comparableWindow(prev, win, now);
    const pt = totals(expenses, incomes, cmp, now);
    const inWin = entriesIn(expenses, win.start, win.end, now);
    const bars = series(expenses, win, type, now);
    return {
      t,
      cmp: compare(t.out, pt.out),
      cmpLabel: prevLabel(type, prev, cmp.partial),
      cats: topCategories(categoryBreakdown(inWin)),
      allCats: categoryBreakdown(inWin),
      bars,
      gran: granularity(win),
      hi: highlights(expenses, bars, win, now),
      sources: sourceBreakdown(entriesIn(incomes, win.start, win.end, now)),
      count: inWin.length,
      empty: t.out === 0 && t.inn === 0,
    };
  }, [expenses, incomes, win, type, now]);
};
