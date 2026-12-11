import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Switch } from '../Switch';
import { useCategories } from '../../hooks/useExpenses';
import { cleanAmount, formatInr, localDateStr } from '../../lib/quickAdd';
import { FREQUENCIES } from '../../lib/recurring';

const Chip = ({ active, onClick, dot, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 text-sm font-semibold ${active ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-ink'}`}
  >
    {dot && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dot }} />}
    {children}
  </button>
);

const Label = ({ children }) => <div className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">{children}</div>;

// Add or edit a recurring bill. Mounted only while open.
export const BillSheet = ({ rule, onSave, onDelete, onClose }) => {
  const { categories } = useCategories();
  const [name, setName] = useState(rule?.name ?? '');
  const [amount, setAmount] = useState(rule ? String(rule.amount) : '');
  const [categoryId, setCategoryId] = useState(rule?.categoryId ?? null);
  const [frequency, setFrequency] = useState(rule?.frequency ?? 'monthly');
  const [nextDate, setNextDate] = useState(rule?.nextDate ?? localDateStr());
  const [autoAdd, setAutoAdd] = useState(rule?.autoAdd ?? false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const value = parseFloat(amount);
  const category = categories.find((c) => c.id === (categoryId ?? categories[0]?.id));
  const valid = name.trim().length > 0 && Number.isFinite(value) && value > 0 && Boolean(category) && /^\d{4}-\d{2}-\d{2}$/.test(nextDate);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave({
      name: name.trim(),
      amount: value,
      categoryId: category.id,
      categoryName: category.name,
      colorHex: category.colorHex,
      frequency,
      nextDate,
      autoAdd: frequency !== 'once' && autoAdd,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={rule ? 'Edit bill' : 'Add a bill'}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{rule ? 'Edit bill' : 'Add a bill'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={20} /></button>
        </div>

        <input
          autoFocus={!rule}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          aria-label="Bill name"
          placeholder="Rent, Netflix, phone recharge…"
          className="mt-4 h-12 w-full rounded-xl border border-line bg-app px-3.5 text-base text-ink outline-none focus:border-brand"
        />

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-muted">&#8377;</span>
          <input
            inputMode="decimal"
            aria-label="Amount"
            value={amount}
            onChange={(e) => setAmount(cleanAmount(e.target.value))}
            maxLength={9}
            placeholder="0"
            className="w-full bg-transparent text-4xl font-extrabold tracking-tight outline-none placeholder:text-line"
          />
        </div>

        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Chip key={c.id} dot={c.colorHex} active={c.id === category?.id} onClick={() => setCategoryId(c.id)}>{c.name}</Chip>
          ))}
        </div>

        <Label>Repeats</Label>
        <div className="flex gap-2">
          {FREQUENCIES.map((f) => <Chip key={f.key} active={frequency === f.key} onClick={() => setFrequency(f.key)}>{f.label}</Chip>)}
        </div>

        <Label>{frequency === 'once' ? 'Due date' : 'Next due date'}</Label>
        <input
          type="date"
          value={nextDate}
          onChange={(e) => setNextDate(e.target.value)}
          aria-label="Next due date"
          className="h-12 w-full rounded-xl border border-line bg-app px-3.5 text-base text-ink outline-none focus:border-brand"
        />

        {frequency === 'once' ? (
          <p className="mt-5 text-xs text-muted">A one-time bill reminds you when it is due. Tap Paid when you pay it and it is added as an expense and removed from here.</p>
        ) : (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-line p-3.5">
            <span className="min-w-0">
              <span className="block text-sm font-bold">Log it automatically</span>
              <span className="block text-xs text-muted">Nothing is paid by this app. On the due date it only records the expense for you, when you open the app. Good for bills that already leave your account on their own (UPI AutoPay, standing instruction). Otherwise leave it off and tap Paid when you pay.</span>
            </span>
            <Switch checked={autoAdd} onChange={setAutoAdd} label="Log automatically" />
          </div>
        )}

        <button type="submit" disabled={!valid} className="mt-5 h-14 w-full rounded-2xl bg-brand text-base font-bold text-white transition-opacity disabled:opacity-40 dark:text-app">
          {valid ? `${rule ? 'Save' : 'Add bill'} · ${formatInr(value)}` : (rule ? 'Save' : 'Add bill')}
        </button>
        {rule && (
          <button
            type="button"
            onClick={() => (armed ? (onDelete(), onClose()) : setArmed(true))}
            className="mt-2 h-12 w-full text-sm font-bold text-money-out"
          >
            {armed ? 'Tap again to delete this bill' : 'Delete bill'}
          </button>
        )}
      </form>
    </div>
  );
};
