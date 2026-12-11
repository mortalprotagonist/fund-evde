import React, { useState } from 'react';
import { Repeat } from 'lucide-react';
import { BillSheet } from './BillSheet';
import { SectionHeader, ShowAll } from './SectionHeader';
import { formatInr } from '../../lib/quickAdd';
import { FREQUENCIES, dueLabel } from '../../lib/recurring';
import { toast } from '../../lib/toast';

const PREVIEW = 4;
const TONE = {
  late: 'bg-money-out/10 text-money-out',
  soon: 'bg-brand-soft text-brand-ink',
  later: 'bg-app text-muted',
};
const freqLabel = (key) => FREQUENCIES.find((f) => f.key === key)?.label.toLowerCase() || key;

// The "Upcoming bills" section of Plan. Data comes from Plan so both sections share one load.
export const BillsView = ({ rules, loading, today, open, onToggle, addRule, updateRule, deleteRule, onPaid }) => {
  const [sheet, setSheet] = useState(null); // null | 'new' | rule
  const [all, setAll] = useState(false);
  const shown = all ? rules : rules.slice(0, PREVIEW);

  const fail = (msg) => () => toast.error(msg);
  const save = (data) => {
    const p = sheet && sheet !== 'new' ? updateRule(sheet.id, data) : addRule(data);
    Promise.resolve(p).catch(fail('Could not save the bill. Try again.'));
  };
  const remove = () => Promise.resolve(deleteRule(sheet.id)).catch(fail('Could not delete the bill. Try again.'));

  // One status line: how many, and what is due first (red when something is overdue or due today).
  const first = rules[0];
  const firstDue = first ? dueLabel(first.nextDate, today) : null;
  const lower = firstDue ? firstDue.text.charAt(0).toLowerCase() + firstDue.text.slice(1) : '';
  const meta = rules.length === 0
    ? 'Rent, subscriptions, EMIs, tickets'
    : `${rules.length} ${rules.length === 1 ? 'bill' : 'bills'} · ${first.name} ${lower}`;
  const alert = Boolean(firstDue) && (firstDue.tone === 'late' || firstDue.text === 'Due today');

  return (
    <section id="bills" aria-label="Upcoming bills" className="flex scroll-mt-4 flex-col gap-3">
      <SectionHeader title="Upcoming bills" meta={meta} alert={alert} open={open} onToggle={onToggle} onAdd={() => setSheet('new')} addLabel="Add bill" />

      <div className={open ? 'flex flex-col gap-3' : 'hidden lg:flex lg:flex-col lg:gap-3'}>

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-line" aria-hidden="true" />
      ) : rules.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-8 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink"><Repeat size={22} /></span>
          <p className="text-base font-bold text-ink">No bills yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted">Add rent, subscriptions, EMIs or a one-time payment once. We remind you when it is due, so you never miss one.</p>
          <button type="button" onClick={() => setSheet('new')} className="mt-4 h-11 rounded-2xl bg-brand px-6 text-sm font-bold text-white dark:text-app">Add your first bill</button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {shown.map((r) => {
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
                  <button type="button" onClick={() => onPaid(r)} className="h-10 flex-none rounded-xl border border-brand px-3.5 text-xs font-bold text-brand-ink">Paid</button>
                )}
              </div>
            );
          })}
          <ShowAll total={rules.length} preview={PREVIEW} open={all} onToggle={() => setAll((v) => !v)} />
        </div>
      )}
      </div>

      {sheet && (
        <BillSheet rule={sheet === 'new' ? null : sheet} onSave={save} onDelete={remove} onClose={() => setSheet(null)} />
      )}
    </section>
  );
};
