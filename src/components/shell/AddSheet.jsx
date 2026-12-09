import React, { useEffect } from 'react';
import { ShoppingBag, TrendingUp, ArrowLeftRight } from 'lucide-react';

const OPTIONS = [
  { key: 'expense', label: 'Expense', hint: 'Money you spent', icon: ShoppingBag },
  { key: 'income', label: 'Money in', hint: 'Pocket money, salary, refunds', icon: TrendingUp },
  { key: 'debt', label: 'Lend or borrow', hint: 'Money with a friend', icon: ArrowLeftRight },
];

// Temporary chooser. Step 2 replaces this with the single quick-add sheet.
export const AddSheet = ({ isOpen, onClose, onPick }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Add entry"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
        <h2 className="mb-3 text-lg font-bold text-ink">What do you want to add?</h2>
        <div className="flex flex-col gap-2">
          {OPTIONS.map(({ key, label, hint, icon }) => {
          const Icon = icon;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(key)}
              className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-app px-4 py-3 text-left transition-colors active:bg-brand-soft"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
                <Icon size={20} />
              </span>
              <span className="flex-1">
                <span className="block text-[15px] font-bold text-ink">{label}</span>
                <span className="block text-xs text-muted">{hint}</span>
              </span>
            </button>
          );
        })}
        </div>
      </div>
    </div>
  );
};
