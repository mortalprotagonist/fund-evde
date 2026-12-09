import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, Check, MessageCircle, Plus, Trash2, UserX } from 'lucide-react';
import { usePeople, useTransactions } from '../hooks/useFirestore';
import { SettleSheet } from '../components/people/SettleSheet';
import { formatInr, localDateStr } from '../lib/quickAdd';
import { dayLabel } from '../lib/activity';
import { personStatus, roundMoney, timeline, rowTitle, reminderText } from '../lib/people';
import { toast } from '../lib/toast';

const groupDays = (rows) => {
  const groups = [];
  rows.forEach((r) => {
    const key = localDateStr(new Date(r.date));
    const g = groups[groups.length - 1];
    if (g && g.key === key) g.rows.push(r);
    else groups.push({ key, label: dayLabel(r.date), rows: [r] });
  });
  return groups;
};

export const PersonDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openAdd } = useOutletContext();
  const { people, loading: peopleLoading, deletePerson } = usePeople();
  const { transactions, loading, recordTransaction, removeTransaction } = useTransactions(id);
  const [settleOpen, setSettleOpen] = useState(false);
  const [confirmPerson, setConfirmPerson] = useState(false);

  const person = people.find((p) => p.id === id);
  const groups = useMemo(() => groupDays(timeline(transactions)), [transactions]);

  if (peopleLoading) {
    return <div className="mx-auto max-w-lg px-5 pt-5"><div className="h-[200px] animate-pulse rounded-[28px] bg-line" aria-hidden="true" /></div>;
  }

  if (!person) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-8 pb-28 text-center">
        <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><UserX size={30} /></span>
        <h1 className="text-2xl font-extrabold text-ink">Person not found</h1>
        <p className="mt-2 text-sm text-muted">They may have been deleted.</p>
        <Link to="/people" className="mt-6 rounded-2xl bg-brand px-5 py-3 text-sm font-bold text-white dark:text-app">Back to People</Link>
      </div>
    );
  }

  const status = personStatus(person.totalBalance);
  const open = Math.abs(roundMoney(person.totalBalance));
  const tone = status === 'owes-you' ? 'text-money-in' : status === 'you-owe' ? 'text-money-out' : 'text-ink';
  const fail = (what) => () => toast.error(`Could not ${what}. Check your connection and try again.`);

  const settle = (data) => {
    Promise.resolve(recordTransaction({ personId: id, ...data })).catch(fail('save that'));
    toast.success(data.type === 'owe' ? `Recorded ${formatInr(data.amount)} from ${person.name}` : `Recorded ${formatInr(data.amount)} paid to ${person.name}`);
  };

  const remove = (tx) => {
    Promise.resolve(removeTransaction(tx)).catch(fail('delete that'));
    toast.info(`Deleted ${formatInr(tx.amount)}`, 6000, {
      label: 'Undo',
      onClick: () => Promise.resolve(recordTransaction({
        personId: tx.personId, type: tx.type, amount: tx.amount, note: tx.note, date: tx.date, isSettlement: tx.isSettlement,
      })).catch(fail('undo')),
    });
  };

  const removePerson = async () => {
    try {
      await deletePerson(person.id);
      navigate('/people', { replace: true });
    } catch {
      toast.error('Could not delete this person. Try again.');
    }
  };

  const remind = () => window.open(`https://wa.me/?text=${encodeURIComponent(reminderText(person))}`, '_blank', 'noopener');

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5">
      <header className="flex items-center gap-3">
        <Link to="/people" aria-label="Back to People" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink"><ArrowLeft size={20} /></Link>
        <h1 className="min-w-0 flex-1 truncate text-[22px] font-extrabold tracking-tight text-ink">{person.name}</h1>
        <button type="button" onClick={() => setConfirmPerson(true)} aria-label={`Delete ${person.name}`} className="flex h-11 w-11 items-center justify-center rounded-full text-money-out hover:bg-app"><Trash2 size={20} /></button>
      </header>

      <section aria-label="Balance" className="rounded-[28px] border border-line bg-surface px-5 pb-5 pt-5 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-2xl font-extrabold text-brand-ink">{(person.name || '?').charAt(0).toUpperCase()}</span>
        <div className="mt-3 text-[13px] font-semibold text-muted">{status === 'owes-you' ? 'Owes you' : status === 'you-owe' ? 'You owe' : 'All settled'}</div>
        <div className={`text-[44px] font-extrabold leading-[1.1] tracking-tight ${tone}`}>{status === 'settled' ? '₹0' : formatInr(open)}</div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => openAdd({ kind: 'debt', personId: person.id })} className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-app text-sm font-bold text-ink"><Plus size={18} />Add</button>
          <button type="button" disabled={status === 'settled'} onClick={() => setSettleOpen(true)} className="h-12 flex-[1.4] rounded-2xl bg-brand text-sm font-bold text-white disabled:opacity-40 dark:text-app">Settle up</button>
          {status === 'owes-you' && (
            <button type="button" onClick={remind} className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-line bg-app text-sm font-bold text-ink"><MessageCircle size={18} />Remind</button>
          )}
        </div>
      </section>

      <section aria-label="History" className="flex flex-col gap-1">
        <h2 className="text-[15px] font-bold text-ink">History</h2>
        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-line" aria-hidden="true" />
        ) : groups.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface p-4 text-center text-sm text-muted">Nothing recorded with {person.name} yet. Tap Add.</p>
        ) : groups.map((g) => (
          <div key={g.key} className="mt-2">
            <div className="py-1 text-xs font-bold uppercase tracking-wide text-muted">{g.label}</div>
            {g.rows.map((r) => {
              const Icon = r.settlement ? Check : r.type === 'lend' ? ArrowUpRight : ArrowDownLeft;
              const amountTone = r.settlement ? 'text-ink' : r.type === 'lend' ? 'text-money-in' : 'text-money-out';
              const after = r.balanceAfter;
              return (
                <div key={r.id} className="flex min-h-[64px] items-center gap-3 border-b border-line py-2 last:border-b-0">
                  <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-app ${amountTone}`}><Icon size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink">{rowTitle(r)}</div>
                    <div className="truncate text-xs text-muted">
                      {r.note && !r.settlement ? `${r.note} · ` : ''}
                      {after === 0 ? 'Settled after this' : `${formatInr(Math.abs(after))} ${after > 0 ? 'owed to you' : 'you owe'} after`}
                    </div>
                  </div>
                  <span className={`text-[15px] font-bold ${amountTone}`}>{formatInr(r.amount)}</span>
                  <button type="button" onClick={() => remove(r)} aria-label="Delete entry" className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-muted hover:bg-app"><Trash2 size={16} /></button>
                </div>
              );
            })}
          </div>
        ))}
      </section>

      {settleOpen && <SettleSheet person={person} onSubmit={settle} onClose={() => setSettleOpen(false)} />}

      {confirmPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5 backdrop-blur-sm" onClick={() => setConfirmPerson(false)}>
          <div role="dialog" aria-modal="true" aria-label="Delete person" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-surface p-6 text-ink shadow-2xl">
            <h2 className="text-lg font-bold">Delete {person.name}?</h2>
            <p className="mt-2 text-sm text-muted">This permanently erases {person.name} and all {transactions.length} {transactions.length === 1 ? 'entry' : 'entries'} with them. It cannot be undone.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setConfirmPerson(false)} className="h-12 flex-1 rounded-2xl bg-app text-sm font-bold text-ink">Cancel</button>
              <button type="button" onClick={removePerson} className="h-12 flex-1 rounded-2xl bg-money-out text-sm font-bold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
