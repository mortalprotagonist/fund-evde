import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { List, Pencil, PiggyBank } from 'lucide-react';
import { BudgetSheet } from './BudgetSheet';
import { SectionHeader, ShowAll } from './SectionHeader';
import { formatInr } from '../../lib/quickAdd';
import { toast } from '../../lib/toast';

const PREVIEW = 3;
const BAR = { ok: 'bg-brand', near: 'bg-gold', over: 'bg-money-out' };

// The "Category budgets" section of Plan. Data comes from Plan so both sections share one load.
export const BudgetsView = ({ categories, budgets, rows, loading, summary, monthlyLimit, setBudget, deleteBudget }) => {
  const [sheet, setSheet] = useState(null); // null | 'new' | row (edit the limit)
  const navigate = useNavigate();
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, PREVIEW);

  const fail = (msg) => () => toast.error(msg);
  const save = (category, amount) => Promise.resolve(setBudget(category, amount)).catch(fail('Could not save the budget. Try again.'));
  const remove = (row) => Promise.resolve(deleteBudget(row.id)).catch(fail('Could not remove the budget. Try again.'));
  const canAdd = categories.some((c) => !budgets.some((b) => b.categoryName?.trim().toLowerCase() === c.name.trim().toLowerCase()));
  const over = rows.filter((r) => r.state === 'over').length;
  const near = rows.filter((r) => r.state === 'near').length;
  const health = over > 0 ? `${over} over` : near > 0 ? `${near} nearly used` : 'all on track';
  const meta = rows.length === 0 ? 'A monthly limit for each category' : `${rows.length} ${rows.length === 1 ? 'budget' : 'budgets'} · ${health}`;

  return (
    <section id="budgets" aria-label="Category budgets" className="flex scroll-mt-4 flex-col gap-3">
      <SectionHeader title="Category budgets" meta={meta} alert={over > 0} onAdd={() => setSheet('new')} addLabel="Add budget" disabled={!canAdd && rows.length > 0} />

      <div className="flex flex-col gap-3">

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-line" aria-hidden="true" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-8 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><PiggyBank size={22} /></span>
          <p className="text-base font-bold text-ink">No category budgets yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Give food, travel or shopping its own monthly limit. You will see on Home when one is nearly used up.</p>
          <button type="button" onClick={() => setSheet('new')} className="mt-4 h-11 rounded-2xl bg-brand px-6 text-sm font-bold text-white dark:text-app">Add your first budget</button>
        </div>
      ) : (
        <>
        {summary.exceedsLimit && <p className="text-xs text-money-out">Your budgets add up to more than your monthly limit of {formatInr(monthlyLimit)}.</p>}
        <ul className="flex flex-col gap-2" aria-label="Category budget list">
          {shown.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-ink">
                  <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: r.colorHex }} />
                  <span className="truncate">{r.name}</span>
                </span>
                <span className="flex flex-none gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/activity?category=${encodeURIComponent(r.name)}`, { state: { backTo: '/plan?view=budgets', backLabel: 'Plan' } })}
                    aria-label={`See ${r.name} spending this month`}
                    title="See spending"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-line text-muted hover:bg-app hover:text-brand"
                  ><List size={17} aria-hidden="true" /></button>
                  <button
                    type="button"
                    onClick={() => setSheet(r)}
                    aria-label={`Edit ${r.name} budget`}
                    title="Edit budget"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-line text-muted hover:bg-app hover:text-brand"
                  ><Pencil size={16} aria-hidden="true" /></button>
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-3">
                <span className={`text-sm font-bold ${r.state === 'over' ? 'text-money-out' : 'text-ink'}`}>
                  {r.state === 'over' ? `${formatInr(r.over)} over` : `${formatInr(r.left)} left`}
                </span>
                <span className="text-xs text-muted">{formatInr(r.spent)} of {formatInr(r.limit)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded bg-line" role="progressbar" aria-valuenow={r.barPct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.name} budget used`}>
                <div className={`h-1.5 rounded ${BAR[r.state]}`} style={{ width: `${r.barPct}%` }} />
              </div>
            </li>
          ))}
          <li className="flex flex-col"><ShowAll total={rows.length} preview={PREVIEW} open={all} onToggle={() => setAll((v) => !v)} /></li>
        </ul>
        </>
      )}
      </div>

      {sheet && (
        <BudgetSheet
          row={sheet === 'new' ? null : sheet}
          categories={categories}
          budgets={budgets}
          onSave={save}
          onDelete={remove}
          onClose={() => setSheet(null)}
        />
      )}
    </section>
  );
};
