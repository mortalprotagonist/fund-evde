import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { formatInr } from '../../lib/quickAdd';

const SHOWN = 10;
const BAR = { ok: 'bg-brand', near: 'bg-gold', over: 'bg-money-out' };
const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

// What one category budget looks like this month: the numbers and the entries behind them.
// "Change limit" hands over to the edit sheet. Mounted only while open.
export const BudgetDetailSheet = ({ row, entries, month, onChangeLimit, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const shown = entries.slice(0, SHOWN);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${row.name} budget`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-surface text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.colorHex }} />{row.name} · {month}
            </h2>
            <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
          </div>
          <div className={`mt-3 text-3xl font-extrabold tracking-tight ${row.state === 'over' ? 'text-money-out' : 'text-ink'}`}>
            {row.state === 'over' ? `${formatInr(row.over)} over` : `${formatInr(row.left)} left`}
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded bg-line" role="progressbar" aria-valuenow={row.barPct} aria-valuemin={0} aria-valuemax={100} aria-label={`${row.name} budget used`}>
            <div className={`h-2 rounded ${BAR[row.state]}`} style={{ width: `${row.barPct}%` }} />
          </div>
          <div className="mt-1.5 text-xs text-muted">{formatInr(row.spent)} spent of {formatInr(row.limit)}</div>
        </div>

        <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-5">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">Spent this month</div>
          {entries.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Nothing spent on {row.name} yet this month.</p>
          ) : (
            <ul className="divide-y divide-line">
              {shown.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-12 flex-none text-xs font-semibold text-muted">{fmtDay(e.date)}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{e.note || e.categoryName}</span>
                  <span className="text-sm font-bold text-ink">{formatInr(e.amount)}</span>
                </li>
              ))}
            </ul>
          )}
          {entries.length > SHOWN && <p className="pb-2 pt-1 text-center text-xs text-muted">and {entries.length - SHOWN} earlier this month</p>}
        </div>

        <div className="border-t border-line px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={onChangeLimit} className="h-12 w-full rounded-2xl border border-brand text-sm font-bold text-brand-ink">Change limit or remove</button>
        </div>
      </section>
    </div>
  );
};
