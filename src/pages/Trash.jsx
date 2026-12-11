import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useExpenses, useIncomes } from '../hooks/useExpenses';
import { usePeople, useTransactions } from '../hooks/useFirestore';
import { trashEntries, trashDaysLeft, deletedLabel, TRASH_DAYS } from '../lib/trash';
import { formatInr } from '../lib/quickAdd';
import { toast } from '../lib/toast';

// Deleted entries wait here for 30 days. Restore brings one back; Delete forever removes it now.
export const Trash = () => {
  const { trashed: tExp, restoreExpense, purgeExpense } = useExpenses();
  const { trashed: tInc, restoreIncome, purgeIncome } = useIncomes();
  const { people } = usePeople();
  const { trashed: tDebt, restoreTransaction, purgeTransaction } = useTransactions();
  const [armed, setArmed] = useState(null); // id (or 'all') waiting for a second tap

  const items = useMemo(() => trashEntries(tExp, tInc, tDebt, people), [tExp, tInc, tDebt, people]);
  const fail = () => toast.error('Could not do that. Check your connection and try again.');

  const restore = (it) => {
    const done = it.kind === 'expense' ? restoreExpense(it.id) : it.kind === 'income' ? restoreIncome(it.id) : restoreTransaction(it.raw);
    Promise.resolve(done).catch(fail);
    toast.success(it.kind === 'debt' ? `Restored ${formatInr(it.amount)} with ${it.sub}` : `Restored ${formatInr(it.amount)} to ${it.sub}`);
  };

  const purge = (it) =>
    Promise.resolve(it.kind === 'expense' ? purgeExpense(it.id) : it.kind === 'income' ? purgeIncome(it.id) : purgeTransaction(it.raw));

  const confirmOne = (it) => {
    if (armed !== it.id) { setArmed(it.id); return; }
    setArmed(null);
    purge(it).catch(fail);
  };

  const emptyAll = () => {
    if (armed !== 'all') { setArmed('all'); return; }
    setArmed(null);
    Promise.all(items.map(purge)).catch(fail);
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <header className="flex items-center gap-3">
        <Link to="/" aria-label="Back to Home" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink"><ArrowLeft size={20} /></Link>
        <h1 className="flex-1 text-[22px] font-extrabold tracking-tight text-ink">Trash</h1>
        {items.length > 0 && (
          <button type="button" onClick={emptyAll} className={`min-h-11 rounded-xl px-3 text-sm font-bold ${armed === 'all' ? 'bg-money-out text-white' : 'text-money-out'}`}>
            {armed === 'all' ? 'Tap again to empty' : 'Empty trash'}
          </button>
        )}
      </header>

      <p className="text-sm text-muted">Deleted expenses, money in and lend/borrow entries stay here for {TRASH_DAYS} days, then they are removed for good.</p>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><Trash2 size={26} /></span>
          <p className="text-base font-bold text-ink">Trash is empty</p>
          <p className="mt-1 text-sm text-muted">Deleted entries will show up here.</p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((it) => (
            <li key={`${it.kind}-${it.id}`} className="flex items-center gap-3 py-3">
              <span
                className="flex h-10 w-10 flex-none items-center justify-center rounded-xl text-base font-extrabold"
                style={{ backgroundColor: `${it.colorHex || '#4F46E5'}22`, color: it.colorHex || '#4F46E5' }}
              >
                {(it.sub[0] || '?').toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink">{it.title}</div>
                <div className="text-xs text-muted">{deletedLabel(it.deletedAt)} · {trashDaysLeft(it.deletedAt)} days left</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-[15px] font-bold ${it.kind === 'income' ? 'text-money-in' : 'text-ink'}`}>{it.kind === 'income' ? '+' : ''}{formatInr(it.amount)}</span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => restore(it)} className="min-h-9 rounded-lg px-2.5 text-xs font-bold text-brand-ink">Restore</button>
                  <button type="button" onClick={() => confirmOne(it)} className={`min-h-9 rounded-lg px-2.5 text-xs font-bold ${armed === it.id ? 'bg-money-out text-white' : 'text-money-out'}`}>
                    {armed === it.id ? 'Tap again' : 'Delete forever'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
