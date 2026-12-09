import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cleanAmount, formatInr, localDateStr, dateStrToISO } from '../../lib/quickAdd';
import { roundMoney, settleCheck, settleType, settleNote } from '../../lib/people';

// Record a full or partial repayment. Mounted only while open.
export const SettleSheet = ({ person, onSubmit, onClose }) => {
  const [amount, setAmount] = useState('');
  const [dateStr, setDateStr] = useState(localDateStr());
  const balance = person.totalBalance;
  const open = Math.abs(roundMoney(balance));
  const theyPay = balance > 0;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const check = settleCheck(parseFloat(amount), balance);
  const remaining = check.ok ? roundMoney(open - check.value) : null;

  const submit = (e) => {
    e.preventDefault();
    if (!check.ok) return;
    onSubmit({
      type: settleType(balance),
      amount: check.value,
      note: settleNote(balance),
      date: dateStrToISO(dateStr),
      isSettlement: true,
    });
    onClose();
  };

  const chip = 'min-h-10 rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-ink';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Settle up"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-lg rounded-t-3xl bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{theyPay ? `${person.name} paid you` : `You paid ${person.name}`}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
        </div>
        <p className="mt-1 text-sm text-muted">{theyPay ? 'They owe you' : 'You owe them'} {formatInr(open)}. Part of it is fine.</p>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-muted">₹</span>
          <input
            autoFocus
            inputMode="decimal"
            aria-label="Amount settled"
            value={amount}
            onChange={(e) => setAmount(cleanAmount(e.target.value))}
            maxLength={10}
            placeholder="0"
            className="w-full bg-transparent text-5xl font-extrabold tracking-tight outline-none placeholder:text-line"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={chip} onClick={() => setAmount(String(open))}>All {formatInr(open)}</button>
          <button type="button" className={chip} onClick={() => setAmount(String(roundMoney(open / 2)))}>Half</button>
        </div>

        <p className={`mt-3 min-h-5 text-sm ${check.reason === 'over' ? 'font-semibold text-money-out' : 'text-muted'}`} aria-live="polite">
          {check.reason === 'over' && `That is more than the ${formatInr(open)} open. Enter ${formatInr(open)} or less.`}
          {remaining === 0 && 'This settles everything.'}
          {remaining > 0 && `${formatInr(remaining)} will still be open.`}
        </p>

        <label className="mt-2 block text-xs font-bold uppercase tracking-wide text-muted">
          Date
          <input type="date" value={dateStr} max={localDateStr()} onChange={(e) => e.target.value && setDateStr(e.target.value)} className="mt-1 min-h-12 w-full rounded-2xl border border-line bg-app px-4 text-base font-semibold normal-case text-ink outline-none focus:border-brand" />
        </label>

        <button type="submit" disabled={!check.ok} className="mt-5 h-14 w-full rounded-2xl bg-brand text-base font-bold text-white transition-opacity disabled:opacity-40 dark:text-app">
          {check.ok ? `Record ${formatInr(check.value)}` : 'Record payment'}
        </button>
      </form>
    </div>
  );
};
