import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { useExpenses, useIncomes } from '../hooks/useExpenses';
import { usePeriodParams } from '../hooks/usePeriodParams';
import { PeriodBar } from '../components/activity/PeriodBar';
import { FiltersSheet } from '../components/activity/FiltersSheet';
import { EntryRow } from '../components/activity/EntryRow';
import { InsightsView } from '../components/activity/InsightsView';
import { QuickAdd } from '../components/shell/QuickAdd';
import {
  PAGE_SIZE, periodWindow, toEntries, defaultFilters, countActive, filterEntries,
  summarize, groupByDay, filterOptions, splitPlanned, searchEntries,
} from '../lib/activity';
import { formatInr } from '../lib/quickAdd';
import { toast } from '../lib/toast';

const TYPE_LABEL = { expense: 'Spent', income: 'Money in' };
const SORT_LABEL = { oldest: 'Oldest first', high: 'Highest first', low: 'Lowest first' };

export const Activity = () => {
  const { expenses, loading: eLoading, deleteExpense, updateExpense, restoreExpense } = useExpenses();
  const { incomes, loading: iLoading, deleteIncome, updateIncome, restoreIncome } = useIncomes();

  const navigate = useNavigate();
  const location = useLocation();
  // Pages that link here (Home's See all, Plan's list icon) pass where to go back to.
  const backTo = location.state?.backTo || null;
  const backLabel = location.state?.backLabel || 'previous page';
  const listRef = useRef(null);
  const sentinelRef = useRef(null);
  // The period and the category filter live in the page address, so the Insights screen shares them and Back restores them.
  const { period, category: nameFilter, setPeriod, setCategory, qs } = usePeriodParams();
  const { type, offset, custom } = period;
  const [filters, setFilters] = useState(defaultFilters);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const searching = query.trim().length > 0;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const [editing, setEditing] = useState(null);
  const [page, setPage] = useState({ sig: '', n: PAGE_SIZE });

  // The Filters row sticks to the top while scrolling; once the page has scrolled past its place, it also shows the period.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([en]) => setStuck(!en.isIntersecting && en.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const entries = useMemo(() => toEntries(expenses, incomes), [expenses, incomes]);
  const win = useMemo(() => periodWindow(type, offset, custom), [type, offset, custom]);
  const list = useMemo(() => {
    // Searching looks at every date, not just the chosen period.
    const base = searching ? filterEntries(searchEntries(entries, query), null, filters) : filterEntries(entries, win, filters);
    if (!nameFilter) return base;
    const key = nameFilter.trim().toLowerCase();
    return base.filter((e) => e.kind === 'expense' && String(e.sub || '').trim().toLowerCase() === key);
  }, [entries, win, filters, nameFilter, searching, query]);
  const now = new Date();
  const totals = useMemo(() => splitPlanned(list, new Date()), [list]);

  // Paging resets whenever the period or filters change.
  const sig = JSON.stringify([type, offset, custom, filters, nameFilter, query]);
  const shown = page.sig === sig ? page.n : PAGE_SIZE;
  const visible = list.slice(0, shown);
  const groups = useMemo(() => {
    if (filters.sort === 'high' || filters.sort === 'low') {
      return [{ key: 'flat', label: SORT_LABEL[filters.sort], rows: visible, ...summarize(visible) }];
    }
    return groupByDay(visible);
  }, [visible, filters.sort]);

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

  // Tapping a category in the summary filters the list below by that category and scrolls to it.
  const pickCategory = (name) => {
    setCategory(name);
    setOpenRow(null);
    if (name) requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const changeType = (t) => {
    setPeriod({ type: t, offset: 0 });
    setOpenRow(null);
  };

  const clearAll = () => { setFilters(defaultFilters); setCategory(''); };
  const closeSearch = () => { setQuery(''); setSearchOpen(false); };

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
      <header className="flex items-center gap-2">
        {backTo && (
          <button type="button" onClick={() => navigate(backTo)} aria-label={`Back to ${backLabel}`} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-app"><ChevronLeft size={22} /></button>
        )}
        <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Activity</h1>
      </header>

      {!searching && <PeriodBar
        type={type}
        label={win.label}
        onType={changeType}
        onStep={(d) => { setPeriod({ offset: offset + d }); setOpenRow(null); }}
        custom={custom}
        onCustom={(c) => setPeriod({ custom: c })}
      />}

      {!searching && <InsightsView
        type={type}
        win={win}
        expenses={expenses}
        incomes={incomes}
        ready={!eLoading && !iLoading}
        activeCategory={nameFilter}
        onPickCategory={pickCategory}
        onMore={() => navigate(`/activity/insights${qs ? `?${qs}` : ''}`, { state: location.state })}
      />}

      <div ref={sentinelRef} aria-hidden="true" className="-my-2 h-px" />
      <div className="sticky top-0 z-30 -mx-5 flex flex-col gap-2 bg-app/95 px-5 py-2 backdrop-blur lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-2">
          {stuck && !searching && (
            <div className="flex flex-none items-center">
              {type !== 'custom' && <button type="button" onClick={() => setPeriod({ offset: offset - 1 })} aria-label="Previous period" className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface"><ChevronLeft size={18} /></button>}
              <span className="px-1 text-sm font-bold text-ink">{win.label}</span>
              {type !== 'custom' && <button type="button" onClick={() => setPeriod({ offset: offset + 1 })} aria-label="Next period" className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface"><ChevronRight size={18} /></button>}
            </div>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="flex h-10 flex-none items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-sm font-bold text-ink"
          >
            <SlidersHorizontal size={16} />Filters
            {active > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] text-white dark:text-app">{active}</span>}
          </button>
          <button
            type="button"
            onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            aria-label={searchOpen ? 'Close search' : 'Search entries'}
            aria-expanded={searchOpen}
            className={`flex h-10 w-10 flex-none items-center justify-center rounded-2xl border border-line ${searchOpen ? 'bg-brand-soft text-brand-ink' : 'bg-surface text-ink'}`}
          >
            {searchOpen ? <X size={17} /> : <Search size={17} />}
          </button>
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto hide-scrollbar">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => (c.clearName ? setCategory('') : setFilters((f) => ({ ...f, ...c.clear })))}
                aria-label={`Remove filter ${c.label}`}
                className="flex h-9 flex-none items-center gap-1.5 rounded-full bg-brand-soft px-3 text-xs font-bold text-brand-ink"
              >
                {c.label}<X size={12} />
              </button>
            ))}
          </div>
        </div>
        {searchOpen && (
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpenRow(null); }}
              placeholder="Search name, category or amount"
              aria-label="Search entries"
              className="h-11 w-full rounded-2xl border border-line bg-surface pl-10 pr-10 text-sm text-ink outline-none focus:border-brand"
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted"><X size={15} /></button>}
          </div>
        )}
      </div>

      <div ref={listRef} className="flex scroll-mt-20 flex-col gap-2">
        {searching && <p className="text-xs text-muted">Searching all dates for <b className="text-ink">{query.trim()}</b>. Clear the search to go back to {win.label}.</p>}
        {!loading && list.length > 0 && (
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              1–{Math.min(shown, list.length)} of {list.length}
              {totals.done.out > 0 && <> · Spent <b className="text-ink">{formatInr(totals.done.out)}</b></>}
              {totals.done.inn > 0 && <> · In <b className="text-money-in">{formatInr(totals.done.inn)}</b></>}
              {totals.planned.out > 0 && <> · Planned {formatInr(totals.planned.out)}</>}
              {totals.planned.inn > 0 && <> · Expected +{formatInr(totals.planned.inn)}</>}
            </span>
            {active > 0 && <button type="button" onClick={clearAll} className="font-bold text-brand-ink">Clear all</button>}
          </div>
        )}
      </div>

      {loading && <div className="h-40 animate-pulse rounded-2xl bg-line" aria-hidden="true" />}

      {!loading && list.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
          {searching
            ? <>No entries match <b className="text-ink">{query.trim()}</b>. <button type="button" onClick={() => setQuery('')} className="font-bold text-brand-ink">Clear search</button></>
            : active > 0
              ? <>No entries match these filters. <button type="button" onClick={clearAll} className="font-bold text-brand-ink">Clear filters</button></>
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
