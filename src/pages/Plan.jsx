import React, { useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Plus, Repeat } from 'lucide-react';
import { BillSheet } from '../components/plan/BillSheet';
import { BudgetsView } from '../components/plan/BudgetsView';
import { useRecurring } from '../hooks/useRecurring';
import { formatInr, localDateStr } from '../lib/quickAdd';
import { FREQUENCIES, dueLabel, sortRules, totalDue } from '../lib/recurring';
import { toast } from '../lib/toast';

const TONE = {
  late: 'bg-money-out/10 text-money-out',
  soon: 'bg-brand-soft text-brand-ink',
  later: 'bg-app text-muted',
};

const freqLabel = (key) => FREQUENCIES.find((f) => f.key === key)?.label.toLowerCase() || key;

export const Plan = () => {
  const { openAdd } = useOutletContext();
  const { rules, loading, addRule, updateRule, deleteRule } = useRecurring();
  const [sheet, setSheet] = useState(null); // null | 'new' | rule
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'budgets' ? 'budgets' : 'bills';
  const setView = (v) => setParams(v === 'budgets' ? { view: 'budgets' } : {}, { replace: true });
  const today = localDateStr();
  const sorted = useMemo(() => sortRules(rules), [rules]);
  const next30 = useMemo(() => totalDue(rules, today, 30), [rules, today]);

  const fail = (msg) => () => toast.error(msg);
  const save = (data) => {
    const p = sheet && sheet !== 'new' ? updateRule(sheet.id, data) : addRule(data);
    Promise.resolve(p).catch(fail('Could not save the bill. Try again.'));
  };
  const remove = () => Promise.resolve(deleteRule(sheet.id)).catch(fail('Could not delete the bill. Try again.'));

  // Paid opens the normal add sheet, filled in. The bill moves to its next date once that entry is saved.
  const paid = (r) => openAdd({ kind: 'expense', amount: r.amount, categoryId: r.categoryId, note: r.name, recurringId: r.id });

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Plan</h1>
        <div role="tablist" aria-label="View" className="flex gap-1 rounded-2xl bg-line/60 p-1">
          {[['bills', 'Bills'], ['budgets', 'Budgets']].map(([k, l]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={view === k}
              onClick={() => setView(k)}
              className={`min-h-9 rounded-xl px-3.5 text-sm font-bold transition-colors ${view === k ? 'bg-surface text-brand-ink shadow-sm' : 'text-muted'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {view === 'budgets' ? <BudgetsView /> : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-[13px] text-muted">Bills that come back every week, month or year.</p>
            <button type="button" onClick={() => setSheet('new')} className="flex h-11 items-center gap-1.5 rounded-2xl bg-brand px-4 text-sm font-bold text-white dark:text-app">
              <Plus size={18} aria-hidden="true" />Add bill
            </button>
          </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-line" aria-hidden="true" />
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><Repeat size={26} /></span>
          <p className="text-base font-bold text-ink">No bills yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Add rent, subscriptions or EMIs once. We will remind you when they are due, so you never miss one.</p>
          <button type="button" onClick={() => setSheet('new')} className="mt-5 h-12 rounded-2xl bg-brand px-6 text-sm font-bold text-white dark:text-app">Add your first bill</button>
        </div>
      ) : (
        <>
          <section aria-label="Next 30 days" className="rounded-2xl border border-line bg-surface p-4">
            <div className="text-[13px] font-semibold text-muted">Due in the next 30 days</div>
            <div className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{formatInr(next30)}</div>
          </section>

          <section aria-label="Upcoming bills" className="flex flex-col gap-2">
            <h2 className="text-[15px] font-bold text-ink">Upcoming</h2>
            {sorted.map((r) => {
              const due = dueLabel(r.nextDate, today);
              return (
                <div key={r.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                  <button type="button" onClick={() => setSheet(r)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Edit ${r.name}`}>
                    <span
                      className="flex h-11 w-11 flex-none items-center justify-center rounded-xl text-base font-extrabold"
                      style={{ backgroundColor: `${r.colorHex || '#4F46E5'}22`, color: r.colorHex || '#4F46E5' }}
                    >
                      {(r.name[0] || '?').toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{r.name}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                        <span className={`rounded-md px-1.5 py-0.5 font-bold ${TONE[due.tone]}`}>{due.text}</span>
                        <span className="truncate">{freqLabel(r.frequency)}{r.autoAdd ? ' · auto' : ''}</span>
                      </span>
                    </span>
                    <span className="text-[15px] font-bold text-ink">{formatInr(r.amount)}</span>
                  </button>
                  {!r.autoAdd && (
                    <button type="button" onClick={() => paid(r)} className="h-10 flex-none rounded-xl border border-brand px-3.5 text-xs font-bold text-brand-ink">Paid</button>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

        </>
      )}

      {sheet && (
        <BillSheet
          rule={sheet === 'new' ? null : sheet}
          onSave={save}
          onDelete={remove}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
};
