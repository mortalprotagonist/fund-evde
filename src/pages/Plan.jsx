import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { BillsView } from '../components/plan/BillsView';
import { BudgetsView } from '../components/plan/BudgetsView';
import { useRecurring } from '../hooks/useRecurring';
import { useCategories, useExpenses, useBudgets } from '../hooks/useExpenses';
import { useCategoryBudgets } from '../hooks/useCategoryBudgets';
import { budgetRows, budgetSummary } from '../lib/categoryBudgets';
import { compactInr, localDateStr } from '../lib/quickAdd';
import { dueLabel, sortRules, totalDue } from '../lib/recurring';

const Tile = ({ label, value, sub, tone }) => (
  <div className="min-w-0 rounded-2xl border border-line bg-surface px-3 py-2.5">
    <div className="truncate text-[11px] font-semibold text-muted">{label}</div>
    <div className={`mt-1 truncate text-lg font-extrabold tracking-tight sm:text-xl ${tone || 'text-ink'}`}>{value}</div>
    {sub && <div className="mt-0.5 truncate text-[11px] text-muted">{sub}</div>}
  </div>
);

// One page for everything planned ahead: a summary, upcoming bills, and category budgets.
export const Plan = () => {
  const { openAdd } = useOutletContext();
  const { rules, loading: rulesLoading, addRule, updateRule, deleteRule } = useRecurring();
  const { categories } = useCategories();
  const { expenses, loading: expensesLoading } = useExpenses();
  const { budgets: limits, loading: limitsLoading } = useBudgets();
  const { budgets, loading: budgetsLoading, setBudget, deleteBudget } = useCategoryBudgets();
  const [params] = useSearchParams();

  const today = localDateStr();
  const sorted = useMemo(() => sortRules(rules), [rules]);
  const next30 = useMemo(() => totalDue(rules, today, 30), [rules, today]);
  const monthlyLimit = limits.find((b) => b.timeFrame === 'monthly')?.amount || 0;
  const rows = useMemo(() => budgetRows(budgets, expenses), [budgets, expenses]);
  const summary = useMemo(() => budgetSummary(rows, expenses, monthlyLimit), [rows, expenses, monthlyLimit]);
  const month = new Date().toLocaleDateString('en-IN', { month: 'long' });
  const ready = !limitsLoading && !budgetsLoading && !expensesLoading && !rulesLoading;

  // Phones show one section open at a time. Unless the user chose, the one that needs attention opens:
  // bills that are overdue or due today, else budgets that are over, else bills.
  const target = params.get('view') === 'budgets' ? 'budgets' : null;
  const [choice, setChoice] = useState(target); // null = automatic
  const billsAlert = sorted.some((r) => { const t = dueLabel(r.nextDate, today); return t.tone === 'late' || t.text === 'Due today'; });
  const auto = billsAlert ? 'bills' : rows.some((r) => r.state === 'over') ? 'budgets' : 'bills';
  const open = choice ?? auto;
  const toggle = (k) => setChoice(k); // one section always stays open, so the page is never empty

  // Old links (/plan?view=budgets) and Home's budget warning jump straight to that section.
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'start' });
  }, [target]);

  // Paid opens the normal add sheet, filled in. The bill moves on (or is removed) once that entry is saved.
  const paid = (r) => openAdd({ kind: 'expense', amount: r.amount, categoryId: r.categoryId, note: r.name, recurringId: r.id });

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5 px-5 pb-32 pt-5 lg:max-w-5xl lg:px-8 lg:pb-12 lg:pt-8">
      <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Plan</h1>

      {ready ? (
        <section aria-label="Plan summary" className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            <Tile label="Monthly limit" value={monthlyLimit > 0 ? compactInr(monthlyLimit) : 'Not set'} sub={month} />
            <Tile label="Budgeted" value={compactInr(summary.budgeted)} sub={rows.length ? `${rows.length} ${rows.length === 1 ? 'category' : 'categories'}` : 'No budgets'} tone={summary.exceedsLimit ? 'text-money-out' : undefined} />
            <Tile label="Bills, 30 days" value={compactInr(next30)} sub={`${sorted.length} ${sorted.length === 1 ? 'bill' : 'bills'}`} />
          </div>
        </section>
      ) : (
        <div className="h-24 animate-pulse rounded-2xl bg-line" aria-hidden="true" />
      )}

      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <BillsView rules={sorted} loading={rulesLoading} today={today} open={open === 'bills'} onToggle={() => toggle('bills')} addRule={addRule} updateRule={updateRule} deleteRule={deleteRule} onPaid={paid} />
        <BudgetsView categories={categories} budgets={budgets} rows={rows} loading={budgetsLoading || expensesLoading} summary={summary} monthlyLimit={monthlyLimit} open={open === 'budgets'} onToggle={() => toggle('budgets')} setBudget={setBudget} deleteBudget={deleteBudget} />
      </div>
    </div>
  );
};
