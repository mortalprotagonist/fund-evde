import React from 'react';
import { ChevronRight } from 'lucide-react';
import { formatInr } from '../../lib/quickAdd';
import { nameKey } from '../../lib/categoryBudgets';
import { useInsightsData } from '../../hooks/useInsightsData';

// The top of Activity: summary card and top categories for the chosen period. The charts live on their own
// screen (InsightsDetails), reached with "More insights".
export const InsightsView = ({ type, win, expenses, incomes, ready, activeCategory = '', onPickCategory, onMore }) => {
  const data = useInsightsData(type, win, expenses, incomes);
  const { t, cmp } = data;

  // The list below shows the empty state, so nothing is drawn here when there is nothing to show.
  if (!ready || data.empty) return null;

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
        <section aria-label="Spending by category" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-[15px] font-bold text-ink">Where it went</h2>
            {onPickCategory && <span className="text-xs text-muted">Tap to filter the list</span>}
          </div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 hide-scrollbar lg:-mx-8 lg:px-8">
            {data.cats.map((c) => {
              const pickable = onPickCategory && c.id !== '__other';
              const on = activeCategory && nameKey(activeCategory) === nameKey(c.name);
              const body = (
                <>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                    <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: c.colorHex }} />
                    <span className="max-w-[110px] truncate">{c.name}</span>
                  </span>
                  <span className="mt-1 block text-[15px] font-extrabold text-ink">{formatInr(c.amount)}</span>
                  <span className="text-xs text-muted">{c.pct}% of spending</span>
                </>
              );
              const base = `flex-none rounded-2xl border px-3 py-2.5 text-left ${on ? 'border-brand bg-brand-soft' : 'border-line bg-surface'}`;
              return pickable ? (
                <button key={c.id} type="button" aria-pressed={Boolean(on)} onClick={() => onPickCategory(on ? '' : c.name)} className={base}>{body}</button>
              ) : (
                <div key={c.id} className={base}>{body}</div>
              );
            })}
          </div>
        </section>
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
