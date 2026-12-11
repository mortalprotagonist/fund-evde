import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useExpenses, useIncomes } from '../hooks/useExpenses';
import { PeriodBar } from '../components/activity/PeriodBar';
import { FiltersSheet } from '../components/activity/FiltersSheet';
import { EntryRow } from '../components/activity/EntryRow';
import { InsightsView } from '../components/activity/InsightsView';
import { QuickAdd } from '../components/shell/QuickAdd';
import {
  PAGE_SIZE, periodWindow, toEntries, defaultFilters, countActive, filterEntries,
  summarize, groupByDay, filterOptions,
} from '../lib/activity';
import { localDateStr, addDays, formatInr } from '../lib/quickAdd';
import { toast } from '../lib/toast';

const TYPE_LABEL = { expense: 'Spent', income: 'Money in' };
const SORT_LABEL = { oldest: 'Oldest first', high: 'Highest first', low: 'Lowest first' };

export const Activity = () => {
  const { expenses, loading: eLoading, deleteExpense, updateExpense, restoreExpense } = useExpenses();
  const { incomes, loading: iLoading, deleteIncome, updateIncome, restoreIncome } = useIncomes();

  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'charts' ? 'charts' : 'list';
  const setView = (v) => { setOpenRow(null); setParams(v === 'charts' ? { view: 'charts' } : {}, { replace: true }); };
  const [type, setType] = useState('month');
  const [offset, setOffset] = useState(0);
  const [custom, setCustom] = useState(() => ({ from: localDateStr(addDays(new Date(), -6)), to: localDateStr() }));
  const [filters, setFilters] = useState(defaultFilters);
  // Plan's category budgets link here with ?category=Food; matched by category NAME so older entries are included.
  const [nameFilter, setNameFilter] = useState(() => params.get('category') || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const [editing, setEditing] = useState(null);
  const [page, setPage] = useState({ sig: '', n: PAGE_SIZE });

  const entries = useMemo(() => toEntries(expenses, incomes), [expenses, incomes]);
  const win = useMemo(() => periodWindow(type, offset, custom), [type, offset, custom]);
  const list = useMemo(() => {
    const base = filterEntries(entries, win, filters);
    if (!nameFilter) return base;
    const key = nameFilter.trim().toLowerCase();
    return base.filter((e) => e.kind === 'expense' && String(e.sub || '').trim().toLowerCase() === key);
  }, [entries, win, filters, nameFilter]);
  const totals = useMemo(() => summarize(list), [list]);

  // Paging resets whenever the period or filters change.
  const sig = JSON.stringify([type, offset, custom, filters, nameFilter]);
  const shown = page.sig === sig ? page.n : PAGE_SIZE;
  const visible = list.slice(0, shown);
  const groups = useMemo(() => {
    if (filters.sort === 'high' || filters.sort === 'low') {
      return [{ key: 'flat', label: SORT_LABEL[filters.sort], rows: visible, ...summarize(visible) }];
    }
    return groupByDay(visible);
  }, [visible, filters.sort]);

  const now = new Date();
  const active = countActive(filters) + (nameFilter ? 1 : 0);
  const loading = eLoading || iLoading;

  const chips = useMemo(() => {
    const names = new Map(filterOptions(entries).map((o) => [o.id, o.name]));
    const out = [];
    if (nameFilter) out.push({ key: 'name', label: nameFilter, clearName: true });
    if (filters.type !== 'all') out.push({ key: 'type', label: TYPE_LABEL[filters.type], clear: { type: 'all', refIds: [] } });
    filters.refIds.forEach((id) => out.push({ key: `r-${id}`, label: names.get(id) || 'Category', clear: { refIds: filters.refIds.filter((x) => x !== id) } }));
    filters.payments.forEach((p) => out.push({ key: `p-${p}`, label: p, clear: { payments: filters.payments.filter((x) => x !== p) } }));
    if (filters.min !== '' || filters.max !== '') {
      out.push({ key: 'amt', label: `₹${filters.min || '0'} – ${filters.max ? `₹${filters.max}` : 'any'}`, clear: { min: '', max: '' } });
    }
    if (filters.sort !== 'newest') out.push({ key: 'sort', label: SORT_LABEL[filters.sort], clear: { sort: 'newest' } });
    return out;
  }, [filters, entries, nameFilter]);

  const changeType = (t) => {
    setType(t);
    setOffset(0);
    setOpenRow(null);
  };

  const remove = (entry) => {
    const isExpense = entry.kind === 'expense';
    const fail = () => toast.error('Could not delete. Check your connection and try again.');
    Promise.resolve(isExpense ? deleteExpense(entry.id) : deleteIncome(entry.id)).catch(fail);
    setOpenRow(null);
    toast.info(`Moved ${formatInr(entry.amount)} to Trash`, 6000, {
      label: 'Undo',
      onClick: () => Promise.resolve(isExpense ? restoreExpense(entry.id) : restoreIncome(entry.id)).catch(() => toast.error('Could not undo. Add it again.')),
    });
  };

  const update = (entry, patch) => (entry.kind === 'expense' ? updateExpense(entry.id, patch) : updateIncome(entry.id, patch));

  const openEdit = (entry) => { setOpenRow(null); setEditing(entry); };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Activity</h1>
        <div role="tablist" aria-label="View" className="flex gap-1 rounded-2xl bg-line/60 p-1">
          {[['list', 'List'], ['charts', 'Insights']].map(([k, l]) => (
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

      <PeriodBar
        type={type}
        label={win.label}
        onType={changeType}
        onStep={(d) => { setOffset((o) => o + d); setOpenRow(null); }}
        custom={custom}
        onCustom={setCustom}
      />

      {view === 'charts' ? (
        <InsightsView type={type} win={win} expenses={expenses} incomes={incomes} ready={!eLoading && !iLoading} />
      ) : (
        <>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="flex h-11 flex-none items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-sm font-bold text-ink"
          >
            <SlidersHorizontal size={16} />Filters
            {active > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] text-white dark:text-app">{active}</span>}
          </button>
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto hide-scrollbar">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => (c.clearName ? setNameFilter('') : setFilters((f) => ({ ...f, ...c.clear })))}
                aria-label={`Remove filter ${c.label}`}
                className="flex h-9 flex-none items-center gap-1.5 rounded-full bg-brand-soft px-3 text-xs font-bold text-brand-ink"
              >
                {c.label}<X size={12} />
              </button>
            ))}
          </div>
        </div>
        {!loading && list.length > 0 && (
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              1–{Math.min(shown, list.length)} of {list.length}
              {totals.out > 0 && <> · Spent <b className="text-ink">{formatInr(totals.out)}</b></>}
              {totals.inn > 0 && <> · In <b className="text-money-in">{formatInr(totals.inn)}</b></>}
            </span>
            {active > 0 && <button type="button" onClick={() => { setFilters(defaultFilters); setNameFilter(''); }} className="font-bold text-brand-ink">Clear all</button>}
          </div>
        )}
      </div>

      {loading && <div className="h-40 animate-pulse rounded-2xl bg-line" aria-hidden="true" />}

      {!loading && list.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
          {active > 0
            ? <>No entries match these filters. <button type="button" onClick={() => { setFilters(defaultFilters); setNameFilter(''); }} className="font-bold text-brand-ink">Clear filters</button></>
            : <>Nothing in {win.label}. Tap <b className="text-ink">+</b> to add an entry.</>}
        </div>
      )}

      {groups.map((g) => (
        <section key={g.key} aria-label={g.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-1 text-xs font-bold text-muted">
            <span>{g.label}</span>
            <span>{[g.out > 0 && formatInr(g.out), g.inn > 0 && `+${formatInr(g.inn)}`].filter(Boolean).join(' · ')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {g.rows.map((e) => (
              <EntryRow
                key={`${e.kind}-${e.id}`}
                entry={e}
                planned={new Date(e.date).getTime() > now.getTime()}
                open={openRow === `${e.kind}-${e.id}`}
                onOpen={() => setOpenRow(`${e.kind}-${e.id}`)}
                onClose={() => setOpenRow(null)}
                onTap={() => openEdit(e)}
                onEdit={() => openEdit(e)}
                onDelete={() => remove(e)}
              />
            ))}
          </div>
        </section>
      ))}

      {list.length > shown && (
        <button
          type="button"
          onClick={() => setPage({ sig, n: shown + PAGE_SIZE })}
          className="h-12 rounded-2xl border border-line bg-surface text-sm font-bold text-brand-ink"
        >
          Show {Math.min(PAGE_SIZE, list.length - shown)} more ({list.length - shown} left)
        </button>
      )}

        </>
      )}

      {filtersOpen && (
        <FiltersSheet entries={entries} win={win} filters={filters} onApply={setFilters} onClose={() => setFiltersOpen(false)} />
      )}

      <QuickAdd
        key={editing ? `${editing.kind}-${editing.id}` : 'none'}
        isOpen={Boolean(editing)}
        editing={editing}
        expenses={expenses}
        onUpdateEntry={update}
        onDeleteEntry={remove}
        onClose={() => setEditing(null)}
      />
    </div>
  );
};
