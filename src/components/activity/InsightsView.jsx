import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { formatInr } from '../../lib/quickAdd';
import { nameKey } from '../../lib/categoryBudgets';
import { useInsightsData } from '../../hooks/useInsightsData';
import { Card } from './InsightsParts';

// The top of Activity: summary card and top categories for the chosen period. The charts live on their own
// screen (InsightsDetails), reached with "More insights".
export const InsightsView = ({ type, win, expenses, incomes, ready, activeCategory = '', onPickCategory, onMore }) => {
  const data = useInsightsData(type, win, expenses, incomes);
  const [showAllCats, setShowAllCats] = useState(false);
  const { t, cmp } = data;

  // The list below shows the empty state, so nothing is drawn here when there is nothing to show.
  if (!ready || data.empty) return null;

  const cats = showAllCats ? data.cats : data.cats.slice(0, 4);

  return (
    <>
      <section aria-label="Summary" className="rounded-[28px] bg-hero px-5 pb-4 pt-4 text-white">
        <div className="text-[13px] font-semibold text-indigo-200">Spent</div>
        <div className="my-0.5 text-[38px] font-extrabold leading-[1.1] tracking-tight">{formatInr(t.out)}</div>
        <div className="text-[13px] text-indigo-200">
          {cmp.hasPrev
            ? (cmp.dir === 'same'
              ? `Same as ${data.cmpLabel}`
              : `${formatInr(Math.abs(cmp.diff))} ${cmp.dir === 'down' ? 'less' : 'more'} than ${data.cmpLabel} (${Math.abs(cmp.pct)}%)`)
            : `${data.count} ${data.count === 1 ? 'expense' : 'expenses'}`}
        </div>
        <div className="mt-3 flex gap-3">
          <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">Money in</div><b className="text-[17px]">{formatInr(t.inn)}</b></div>
          {t.inn > 0
            ? <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">{t.net >= 0 ? 'Left over' : 'Spent more than in'}</div><b className="text-[17px]">{formatInr(Math.abs(t.net))}</b></div>
            : <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">Entries</div><b className="text-[17px]">{data.count}</b></div>}
        </div>
      </section>

      {t.out > 0 && (
        <Card title="Where it went" label="Spending by category">
          {onPickCategory && <p className="-mt-2 mb-1 text-xs text-muted">Tap a category to see its entries below.</p>}
          <ul className="flex flex-col">
            {cats.map((c) => {
              const pickable = onPickCategory && c.id !== '__other';
              const on = activeCategory && nameKey(activeCategory) === nameKey(c.name);
              const body = (
                <>
                  <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: c.colorHex }} />
                  <span className="min-w-0 flex-1 text-left">
                    <span className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold text-ink">{c.name}</span><b className="text-ink">{formatInr(c.amount)}</b></span>
                    <span className="mt-1 flex items-center gap-2">
                      <span className="h-1.5 flex-1 overflow-hidden rounded bg-line"><span className="block h-1.5 rounded" style={{ width: `${c.pct}%`, backgroundColor: c.colorHex }} /></span>
                      <span className="w-9 text-right text-xs text-muted">{c.pct}%</span>
                    </span>
                  </span>
                </>
              );
              return (
                <li key={c.id} className="border-b border-line last:border-b-0">
                  {pickable ? (
                    <button
                      type="button"
                      aria-pressed={Boolean(on)}
                      onClick={() => onPickCategory(on ? '' : c.name)}
                      className={`-mx-2 flex min-h-12 w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-2 ${on ? 'bg-brand-soft' : 'hover:bg-app'}`}
                    >{body}</button>
                  ) : (
                    <div className="flex min-h-12 items-center gap-3 py-2">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {data.cats.length > 4 && (
            <button type="button" onClick={() => setShowAllCats((v) => !v)} className="mt-1 h-10 w-full text-sm font-bold text-brand-ink">
              {showAllCats ? 'Show fewer' : `Show all ${data.cats.length}`}
            </button>
          )}
        </Card>
      )}

      <button
        type="button"
        onClick={onMore}
        className="flex h-12 w-full items-center justify-between rounded-2xl border border-line bg-surface px-4 text-sm font-bold text-ink"
      >
        More insights
        <ChevronRight size={18} className="text-muted" aria-hidden="true" />
      </button>
    </>
  );
};
