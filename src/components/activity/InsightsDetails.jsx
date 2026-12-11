import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { formatInr } from '../../lib/quickAdd';
import { useInsightsData } from '../../hooks/useInsightsData';
import { donutSizeClass } from '../../lib/homeStats';
import { BARS_TITLE } from '../../lib/insights';
import { Bars, Card } from './InsightsParts';

// The full Insights screen body for the chosen period: split chart, bars, highlights and money in by source.
export const InsightsDetails = ({ type, win, expenses, incomes, ready }) => {
  const data = useInsightsData(type, win, expenses, incomes);
  const { t, hi } = data;

  if (!ready) return <div className="h-40 animate-pulse rounded-[22px] bg-line" aria-hidden="true" />;
  if (data.empty) {
    return (
      <p className="rounded-[22px] border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
        Nothing logged for {win.label}. Pick another period, or tap + to add an entry.
      </p>
    );
  }

  return (
    <>
      {t.out > 0 && (
        <>
          <Card title="Spending split" label="Spending split chart">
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
                <span className={`font-extrabold text-ink ${donutSizeClass(formatInr(t.out))}`}>{formatInr(t.out)}</span>
              </div>
            </div>
          </Card>

          <Card title="By category" label="Spending by category">
            <ul className="flex flex-col">
              {data.allCats.map((c) => (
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
            {data.sources.map((src) => (
              <li key={src.id} className="flex min-h-11 items-center gap-3 border-b border-line py-2 text-sm last:border-b-0">
                <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: src.colorHex }} />
                <span className="min-w-0 flex-1 truncate font-semibold text-ink">{src.name}</span>
                <b className="text-money-in">+{formatInr(src.amount)}</b>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
};
