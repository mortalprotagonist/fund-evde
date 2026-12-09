import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cleanAmount, formatInr } from '../../lib/quickAdd';

// Set or change the monthly limit. Mounted only while open.
export const LimitSheet = ({ current, onSave, onRemove, onClose }) => {
  const [amount, setAmount] = useState(current ? String(current) : '');
  const value = Math.round(parseFloat(amount));
  const valid = Number.isFinite(value) && value > 0;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave(value);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Monthly limit"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-lg rounded-t-3xl bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Monthly limit</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
        </div>
        <p className="mt-1 text-sm text-muted">A rough number is fine. Students: use your monthly pocket money.</p>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-muted">₹</span>
          <input
            autoFocus
            inputMode="decimal"
            aria-label="Monthly limit"
            value={amount}
            onChange={(e) => setAmount(cleanAmount(e.target.value))}
            maxLength={9}
            placeholder="0"
            className="w-full bg-transparent text-5xl font-extrabold tracking-tight outline-none placeholder:text-line"
          />
        </div>
        <button type="submit" disabled={!valid} className="mt-5 h-14 w-full rounded-2xl bg-brand text-base font-bold text-white transition-opacity disabled:opacity-40 dark:text-app">
          {valid ? `Set limit · ${formatInr(value)}` : 'Set limit'}
        </button>
        {current > 0 && onRemove && (
          <button type="button" onClick={() => { onRemove(); onClose(); }} className="mt-2 h-12 w-full text-sm font-bold text-money-out">
            Remove limit
          </button>
        )}
      </form>
    </div>
  );
};
