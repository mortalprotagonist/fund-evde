import React, { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ChevronRight, Plus, Search } from 'lucide-react';
import { AccountMenu } from '../components/shell/AccountMenu';
import { usePeople, useTransactions } from '../hooks/useFirestore';
import { exportDebtCSV } from '../lib/exportCsv';
import { formatInr } from '../lib/quickAdd';
import { netSummary, visiblePeople, statusCounts, lastActivity, agoLabel, personStatus, roundMoney, PEOPLE_FILTERS } from '../lib/people';

const SEARCH_FROM = 6; // show the search box once the list is long enough to need it

const PersonItem = ({ person, last }) => {
  const status = personStatus(person.totalBalance);
  const amount = Math.abs(roundMoney(person.totalBalance));
  const tone = status === 'owes-you' ? 'text-money-in' : status === 'you-owe' ? 'text-money-out' : 'text-muted';
  const line = status === 'owes-you' ? 'Owes you' : status === 'you-owe' ? 'You owe' : 'All settled';
  return (
    <Link to={`/person/${person.id}`} className={`flex min-h-[68px] items-center gap-3 py-2 ${status === 'settled' ? 'opacity-70' : ''}`}>
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-soft text-base font-extrabold text-brand-ink">
        {(person.name || '?').charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{person.name}</span>
        <span className="block text-xs text-muted">{line}{last ? ` · last entry ${agoLabel(last)}` : ''}</span>
      </span>
      {status !== 'settled' && <span className={`text-[16px] font-bold ${tone}`}>{formatInr(amount)}</span>}
      <ChevronRight size={18} className="flex-none text-muted" aria-hidden="true" />
    </Link>
  );
};

export const People = () => {
  const { openAdd } = useOutletContext();
  const { people, loading } = usePeople();
  const { transactions } = useTransactions();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const summary = useMemo(() => netSummary(people), [people]);
  const counts = useMemo(() => statusCounts(people), [people]);
  const last = useMemo(() => lastActivity(transactions), [transactions]);
  const list = useMemo(() => visiblePeople(people, filter, search), [people, filter, search]);

  const heroTone = summary.net > 0 ? 'text-money-in' : summary.net < 0 ? 'text-money-out' : 'text-ink';
  const heroLine = summary.net > 0 ? 'Overall, people owe you' : summary.net < 0 ? 'Overall, you owe' : people.length ? 'Everything is settled' : 'No one yet';

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <header className="flex items-center justify-between">
        <div>
          <div className="text-[13px] font-semibold text-muted">Money you lent or borrowed</div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-ink">People</h1>
        </div>
        <AccountMenu onExport={() => exportDebtCSV(transactions, people)} exportLabel="Export lend / borrow (CSV)" />
      </header>

      {loading ? (
        <div className="h-[150px] animate-pulse rounded-[28px] bg-line" aria-hidden="true" />
      ) : (
        <section aria-label="Net position" className="rounded-[28px] border border-line bg-surface px-5 pb-4 pt-5">
          <div className="text-[13px] font-semibold text-muted">{heroLine}</div>
          <div className={`my-1 text-[44px] font-extrabold leading-[1.1] tracking-tight ${heroTone}`}>
            {people.length === 0 ? '₹0' : formatInr(Math.abs(summary.net))}
          </div>
          <div className="mt-2 flex gap-3 text-sm">
            <span className="flex-1 rounded-2xl bg-app px-3 py-2"><span className="block text-xs text-muted">They owe you</span><b className="text-money-in">{formatInr(summary.lent)}</b></span>
            <span className="flex-1 rounded-2xl bg-app px-3 py-2"><span className="block text-xs text-muted">You owe</span><b className="text-money-out">{formatInr(summary.owed)}</b></span>
          </div>
        </section>
      )}

      {!loading && people.length > 0 && (
        <>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 hide-scrollbar" role="group" aria-label="Filter people">
            {PEOPLE_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`min-h-10 flex-none rounded-full border px-3.5 text-sm font-semibold ${filter === f.key ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-ink'}`}
              >
                {f.label} <span className="text-muted">{counts[f.key]}</span>
              </button>
            ))}
          </div>

          {people.length >= SEARCH_FROM && (
            <label className="relative block">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name"
                aria-label="Search people"
                className="min-h-12 w-full rounded-2xl border border-line bg-surface pl-11 pr-4 text-base text-ink outline-none focus:border-brand"
              />
            </label>
          )}
        </>
      )}

      {!loading && people.length === 0 && (
        <div className="mt-4 flex flex-col items-center rounded-[22px] border border-dashed border-line bg-surface px-6 py-8 text-center">
          <p className="text-base font-bold text-ink">No one yet</p>
          <p className="mt-1 text-sm text-muted">Lent a friend money, or borrowed some? Add it here and see who owes whom.</p>
          <button type="button" onClick={() => openAdd({ kind: 'debt' })} className="mt-4 flex h-12 items-center gap-2 rounded-2xl bg-brand px-5 text-sm font-bold text-white dark:text-app"><Plus size={18} />Lend or borrow</button>
        </div>
      )}

      {!loading && people.length > 0 && (
        list.length === 0
          ? <p className="py-6 text-center text-sm text-muted">No one matches. Try another filter.</p>
          : <ul className="flex flex-col divide-y divide-line">{list.map((p) => <li key={p.id}><PersonItem person={p} last={last.get(p.id)} /></li>)}</ul>
      )}

      {!loading && people.length > 0 && (
        <button type="button" onClick={() => openAdd({ kind: 'debt' })} className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-sm font-bold text-brand-ink"><Plus size={18} />Lend or borrow</button>
      )}
    </div>
  );
};
