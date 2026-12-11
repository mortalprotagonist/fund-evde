import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cleanAmount, formatInr } from '../../lib/quickAdd';
import { nameKey } from '../../lib/categoryBudgets';

// Add or change a category budget. `row` = the existing budget row when editing. Mounted only while open.
export const BudgetSheet = ({ row, categories, budgets, onSave, onDelete, onClose }) => {
  const free = categories.filter((c) => !budgets.some((b) => nameKey(b.categoryName) === nameKey(c.name)));
  const [categoryId, setCategoryId] = useState(row ? null : free[0]?.id ?? null);
  const [amount, setAmount] = useState(row ? String(row.limit) : '');
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const value = Math.round(parseFloat(amount));
  const category = row ? { name: row.name, id: null, colorHex: row.colorHex } : categories.find((c) => c.id === categoryId);
  const valid = Number.isFinite(value) && value > 0 && Boolean(category);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave(category, value);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={row ? 'Edit budget' : 'Add a budget'}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{row ? `${row.name} budget` : 'Add a budget'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
        </div>
        <p className="mt-1 text-sm text-muted">
          {row
            ? `You have spent ${formatInr(row.spent)} on ${row.name} this month. Change the limit below, or remove the budget.`
            : 'How much do you want to spend on this category each month?'}
          {' '}The count restarts on the 1st. Going over only turns it red, nothing is blocked.
        </p>

        {!row && (
          free.length === 0 ? (
            <p className="mt-4 rounded-xl bg-app p-3 text-sm text-muted">Every category already has a budget.</p>
          ) : (
            <>
              <div className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">Category</div>
              <div className="flex flex-wrap gap-2">
                {free.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={c.id === categoryId}
                    onClick={() => setCategoryId(c.id)}
                    className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 text-sm font-semibold ${c.id === categoryId ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-ink'}`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.colorHex }} />{c.name}
                  </button>
                ))}
              </div>
            </>
          )
        )}

        <div className="mb-1 mt-5 text-xs font-bold uppercase tracking-wide text-muted">Monthly limit</div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-muted">&#8377;</span>
          <input
            autoFocus
            inputMode="decimal"
            aria-label="Monthly budget"
            value={amount}
            onChange={(e) => setAmount(cleanAmount(e.target.value))}
            maxLength={9}
            placeholder="0"
            className="w-full bg-transparent text-5xl font-extrabold tracking-tight outline-none placeholder:text-line"
          />
        </div>

        <button type="submit" disabled={!valid} className="mt-5 h-14 w-full rounded-2xl bg-brand text-base font-bold text-white transition-opacity disabled:opacity-40 dark:text-app">
          {valid ? `${row ? 'Save' : 'Set budget'} · ${formatInr(value)}` : (row ? 'Save' : 'Set budget')}
        </button>
        {row && (
          <button type="button" onClick={() => (armed ? (onDelete(row), onClose()) : setArmed(true))} className="mt-2 h-12 w-full text-sm font-bold text-money-out">
            {armed ? 'Tap again to remove this budget' : 'Remove budget'}
          </button>
        )}
      </form>
    </div>
  );
};
