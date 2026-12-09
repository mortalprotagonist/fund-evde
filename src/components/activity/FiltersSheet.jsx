import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { PAYMENT_METHODS, defaultFilters, filterEntries, filterOptions } from '../../lib/activity';
import { cleanAmount } from '../../lib/quickAdd';

const Chip = ({ active, onClick, dot, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold ${active ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-ink'}`}
  >
    {dot && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dot }} />}
    {children}
  </button>
);

const Block = ({ title, children }) => (
  <div className="mt-5">
    <div className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{title}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

// Mounted only while open. `entries` is everything (all periods) so options are complete;
// `win` is the current period so the button can show how many entries match.
export const FiltersSheet = ({ entries, win, filters, onApply, onClose }) => {
  const [draft, setDraft] = useState(filters);
  const options = useMemo(() => filterOptions(entries, draft.type), [entries, draft.type]);
  const count = useMemo(() => filterEntries(entries, win, draft).length, [entries, win, draft]);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl bg-surface text-ink shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-lg font-bold">Filters</h2>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setDraft(defaultFilters)} className="px-2 text-sm font-bold text-brand-ink">Reset</button>
            <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <Block title="Type">
            {[['all', 'All'], ['expense', 'Spent'], ['income', 'Money in']].map(([k, l]) => (
              <Chip key={k} active={draft.type === k} onClick={() => set({ type: k, refIds: [] })}>{l}</Chip>
            ))}
          </Block>
          {options.length > 0 && (
            <Block title="Category">
              {options.map((o) => (
                <Chip key={o.id} dot={o.colorHex} active={draft.refIds.includes(o.id)} onClick={() => set({ refIds: toggle(draft.refIds, o.id) })}>{o.name}</Chip>
              ))}
            </Block>
          )}
          <Block title="Paid with">
            {PAYMENT_METHODS.map((m) => (
              <Chip key={m} active={draft.payments.includes(m)} onClick={() => set({ payments: toggle(draft.payments, m) })}>{m}</Chip>
            ))}
          </Block>
          <Block title="Sort by">
            {[['newest', 'Newest'], ['oldest', 'Oldest'], ['high', 'Highest'], ['low', 'Lowest']].map(([k, l]) => (
              <Chip key={k} active={draft.sort === k} onClick={() => set({ sort: k })}>{l}</Chip>
            ))}
          </Block>
          <div className="mt-5">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Amount</div>
            <div className="flex items-center gap-2">
              <input inputMode="decimal" aria-label="Minimum amount" placeholder="Min ₹" value={draft.min} onChange={(e) => set({ min: cleanAmount(e.target.value) })} className="min-h-11 w-full rounded-xl border border-line bg-app px-3 text-sm outline-none focus:border-brand" />
              <span className="text-sm text-muted">to</span>
              <input inputMode="decimal" aria-label="Maximum amount" placeholder="Max ₹" value={draft.max} onChange={(e) => set({ max: cleanAmount(e.target.value) })} className="min-h-11 w-full rounded-xl border border-line bg-app px-3 text-sm outline-none focus:border-brand" />
            </div>
          </div>
        </div>

        <div className="border-t border-line px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={() => { onApply(draft); onClose(); }} className="h-14 w-full rounded-2xl bg-brand text-base font-bold text-white dark:text-app">
            Show {count} {count === 1 ? 'entry' : 'entries'}
          </button>
        </div>
      </section>
    </div>
  );
};
