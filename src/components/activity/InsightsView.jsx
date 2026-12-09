import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { formatInr } from '../../lib/quickAdd';
import {
  entriesIn, previousWindow, comparableWindow, totals, compare, prevLabel,
  categoryBreakdown, topCategories, series, highlights, sourceBreakdown, granularity,
} from '../../lib/insights';

const Card = ({ title, children, label }) => (
  <section aria-label={label || title} className="rounded-[22px] border border-line bg-surface p-4">
    {title && <h2 className="mb-3 text-[15px] font-bold text-ink">{title}</h2>}
    {children}
  </section>
);

const BARS_TITLE = { day: 'Spending by day', week: 'Spending by week', month: 'Spending by month' };

const Bars = ({ bars, gran }) => {
  const [picked, setPicked] = useState(null);
  const max = Math.max(...bars.map((b) => b.amount), 1);
  const topIdx = bars.reduce((best, b, i) => (b.amount > (bars[best]?.amount ?? 0) ? i : best), -1);
  const sel = picked != null ? bars[picked] : null;
  const labelEvery = bars.length <= 12 ? 1 : bars.length <= 31 ? 5 : 1;

  return (
    <>
      <p className="mb-2 min-h-5 text-sm text-muted" aria-live="polite">
        {sel ? <><b className="text-ink">{sel.full}</b> · {formatInr(sel.amount)}</> : 'Tap a bar to see the amount.'}
      </p>
      <div className="flex h-32 items-end gap-[3px]" role="group" aria-label={BARS_TITLE[gran]}>
        {bars.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked(picked === i ? null : i)}
            aria-label={`${b.full}: ${formatInr(b.amount)}`}
            aria-pressed={picked === i}
            className="flex h-full min-w-0 flex-1 items-end"
          >
            <span
              className={`block w-full rounded-t-[4px] ${b.future ? 'bg-line' : picked === i ? 'bg-brand' : i === topIdx ? 'bg-gold' : 'bg-brand/40'}`}
              style={{ height: `${b.amount > 0 ? Math.max(4, Math.round((b.amount / max) * 100)) : 2}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-[3px]" aria-hidden="true">
        {bars.map((b, i) => (
          <span key={i} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center text-[10px] text-muted">
            {i % labelEvery === 0 ? b.label : ''}
          </span>
        ))}
      </div>
    </>
  );
};

// Charts for the period chosen in Activity. The parent owns the period control and the data.
export const InsightsView = ({ type, win, expenses, incomes, ready }) => {
  const now = useMemo(() => new Date(), []);

  const data = useMemo(() => {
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
      bars,
      gran: granularity(win),
      hi: highlights(expenses, bars, win, now),
      sources: sourceBreakdown(entriesIn(incomes, win.start, win.end, now)),
      count: inWin.length,
    };
  }, [expenses, incomes, win, type, now]);

  const empty = ready && data.t.out === 0 && data.t.inn === 0;
  const { t, cmp, hi } = data;

  return (
    <>
      {!ready && <div className="h-40 animate-pulse rounded-[22px] bg-line" aria-hidden="true" />}

      {empty && (
        <p className="rounded-[22px] border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
          Nothing logged for {win.label}. Pick another period, or tap + to add an entry.
        </p>
      )}

      {ready && !empty && (
        <>
          <section aria-label="Summary" className="rounded-[28px] bg-hero px-5 pb-5 pt-5 text-white">
            <div className="text-[13px] font-semibold text-indigo-200">Spent</div>
            <div className="my-1 text-[44px] font-extrabold leading-[1.1] tracking-tight">{formatInr(t.out)}</div>
            <div className="text-[13px] text-indigo-200">
              {cmp.hasPrev
                ? (cmp.dir === 'same'
                  ? `Same as ${data.cmpLabel}`
                  : `${formatInr(Math.abs(cmp.diff))} ${cmp.dir === 'down' ? 'less' : 'more'} than ${data.cmpLabel} (${Math.abs(cmp.pct)}%)`)
                : `${data.count} ${data.count === 1 ? 'expense' : 'expenses'}`}
            </div>
            <div className="mt-4 flex gap-3">
              <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">Money in</div><b className="text-[17px]">{formatInr(t.inn)}</b></div>
              {t.inn > 0
                ? <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">{t.net >= 0 ? 'Left over' : 'Spent more than in'}</div><b className="text-[17px]">{formatInr(Math.abs(t.net))}</b></div>
                : <div className="flex-1 rounded-2xl bg-white/15 px-3 py-2"><div className="text-xs text-indigo-200">Entries</div><b className="text-[17px]">{data.count}</b></div>}
            </div>
          </section>

          {t.out > 0 && (
            <>
              <Card title="Where it went" label="Spending by category">
                <div className="relative mx-auto h-48 w-48" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.cats} dataKey="amount" nameKey="name" innerRadius={62} outerRadius={90} stroke="none" paddingAngle={data.cats.length > 1 ? 2 : 0}>
                        {data.cats.map((c) => <Cell key={c.id} fill={c.colorHex} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs font-semibold text-muted">{data.cats.length} {data.cats.length === 1 ? 'category' : 'categories'}</span>
                    <span className="text-xl font-extrabold text-ink">{formatInr(t.out)}</span>
                  </div>
                </div>
                <ul className="mt-3 flex flex-col">
                  {data.cats.map((c) => (
                    <li key={c.id} className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-b-0">
                      <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: c.colorHex }} />
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold text-ink">{c.name}</span><b className="text-ink">{formatInr(c.amount)}</b></span>
                        <span className="mt-1 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded bg-line"><span className="block h-1.5 rounded" style={{ width: `${c.pct}%`, backgroundColor: c.colorHex }} /></span>
                          <span className="w-9 text-right text-xs text-muted">{c.pct}%</span>
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title={BARS_TITLE[data.gran]}>
                <Bars key={`${win.start.getTime()}-${win.end.getTime()}`} bars={data.bars} gran={data.gran} />
              </Card>

              <Card title="Highlights">
                <dl className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-muted">Average per day</dt><dd className="font-bold text-ink">{formatInr(hi.perDay)}</dd></div>
                  {hi.top && <div className="flex justify-between gap-3"><dt className="text-muted">Highest {data.gran}</dt><dd className="text-right font-bold text-ink">{hi.top.full} · {formatInr(hi.top.amount)}</dd></div>}
                  {hi.biggest && <div className="flex justify-between gap-3"><dt className="text-muted">Biggest expense</dt><dd className="text-right font-bold text-ink">{formatInr(hi.biggest.amount)} · {hi.biggest.note || hi.biggest.categoryName}</dd></div>}
                </dl>
              </Card>
            </>
          )}

          {data.sources.length > 0 && (
            <Card title="Money in" label="Money in by source">
              <ul className="flex flex-col">
                {data.sources.map((s) => (
                  <li key={s.id} className="flex min-h-11 items-center gap-3 border-b border-line py-2 text-sm last:border-b-0">
                    <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: s.colorHex }} />
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{s.name}</span>
                    <b className="text-money-in">+{formatInr(s.amount)}</b>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </>
  );
};
