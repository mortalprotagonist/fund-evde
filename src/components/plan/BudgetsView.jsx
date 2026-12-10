import React, { useMemo, useState } from 'react';
import { PiggyBank, Plus } from 'lucide-react';
import { BudgetSheet } from './BudgetSheet';
import { useCategories, useExpenses, useBudgets } from '../../hooks/useExpenses';
import { useCategoryBudgets } from '../../hooks/useCategoryBudgets';
import { budgetRows, budgetSummary } from '../../lib/categoryBudgets';
import { formatInr } from '../../lib/quickAdd';
import { toast } from '../../lib/toast';

const BAR = { ok: 'bg-brand', near: 'bg-gold', over: 'bg-money-out' };

// The "Budgets" view of Plan: one monthly limit per category, with progress for this month.
export const BudgetsView = () => {
  const { categories } = useCategories();
  const { expenses, loading: eLoading } = useExpenses();
  const { budgets: limits } = useBudgets();
  const { budgets, loading, setBudget, deleteBudget } = useCategoryBudgets();
  const [sheet, setSheet] = useState(null); // null | 'new' | row

  const monthlyLimit = limits.find((b) => b.timeFrame === 'monthly')?.amount || 0;
  const rows = useMemo(() => budgetRows(budgets, expenses), [budgets, expenses]);
  const summary = useMemo(() => budgetSummary(rows, expenses, monthlyLimit), [rows, expenses, monthlyLimit]);
  const month = new Date().toLocaleDateString('en-IN', { month: 'long' });

  const fail = (msg) => () => toast.error(msg);
  const save = (category, amount) => Promise.resolve(setBudget(category, amount)).catch(fail('Could not save the budget. Try again.'));
  const remove = (row) => Promise.resolve(deleteBudget(row.id)).catch(fail('Could not remove the budget. Try again.'));
  const canAdd = categories.some((c) => !budgets.some((b) => b.categoryName?.trim().toLowerCase() === c.name.trim().toLowerCase()));

  if (loading || eLoading) return <div className="h-40 animate-pulse rounded-2xl bg-line" aria-hidden="true" />;

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-muted">Limits per category for {month}.</p>
        <button type="button" onClick={() => setSheet('new')} disabled={!canAdd && rows.length > 0} className="flex h-11 items-center gap-1.5 rounded-2xl bg-brand px-4 text-sm font-bold text-white disabled:opacity-40 dark:text-app">
          <Plus size={18} aria-hidden="true" />Add budget
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><PiggyBank size={26} /></span>
          <p className="text-base font-bold text-ink">No category budgets yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Give food, travel or shopping its own monthly limit. You will see on Home when one is nearly used up.</p>
          <button type="button" onClick={() => setSheet('new')} className="mt-5 h-12 rounded-2xl bg-brand px-6 text-sm font-bold text-white dark:text-app">Add your first budget</button>
        </div>
      ) : (
        <>
          <section aria-label="Budget summary" className="rounded-2xl border border-line bg-surface p-4">
            <div className="text-[13px] font-semibold text-muted">Budgeted for {month}</div>
            <div className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{formatInr(summary.budgeted)}</div>
            {summary.exceedsLimit && <p className="mt-1 text-xs text-money-out">That is more than your monthly limit of {formatInr(monthlyLimit)}.</p>}
            {monthlyLimit > 0 && !summary.exceedsLimit && (
              <p className="mt-1 text-xs text-muted">{formatInr(summary.unassigned)} of your {formatInr(monthlyLimit)} monthly limit is not given to a category. It is room for everything else.</p>
            )}
            {summary.unbudgetedSpent > 0 && <p className="mt-1 text-xs text-muted">{formatInr(summary.unbudgetedSpent)} spent in categories without a budget.</p>}
          </section>

          <ul className="flex flex-col gap-2" aria-label="Category budgets">
            {rows.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => setSheet(r)} aria-label={`Edit ${r.name} budget`} className="w-full rounded-2xl border border-line bg-surface p-3.5 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-ink">
                      <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: r.colorHex }} />
                      <span className="truncate">{r.name}</span>
                    </span>
                    <span className={`text-sm font-bold ${r.state === 'over' ? 'text-money-out' : 'text-ink'}`}>
                      {r.state === 'over' ? `${formatInr(r.over)} over` : `${formatInr(r.left)} left`}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded bg-line" role="progressbar" aria-valuenow={r.barPct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.name} budget used`}>
                    <div className={`h-2 rounded ${BAR[r.state]}`} style={{ width: `${r.barPct}%` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs text-muted">
                    <span>{formatInr(r.spent)} of {formatInr(r.limit)}</span>
                    <span>{r.pct}%</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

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
    </>
  );
};
