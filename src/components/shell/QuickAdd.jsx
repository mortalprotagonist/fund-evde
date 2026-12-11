import React, { useEffect, useMemo, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useCategories, useIncomeSources } from '../../hooks/useExpenses';
import { toast } from '../../lib/toast';
import {
  localDateStr, addDays, dateStrToISO, sortByUsage, recentRepeats, cleanAmount, formatInr,
} from '../../lib/quickAdd';

const PAYMENT_METHODS = ['In Hand', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Other'];
const PAY_KEY = 'fundEvde_lastPayment';
const KINDS = [
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Money in' },
  { key: 'debt', label: 'Lend / Owe' },
];
const COLORS = ['#EF4444', '#F97316', '#F59E0B', '#10B981', '#06B6D4', '#6366F1', '#8B5CF6', '#EC4899'];
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

const readPayment = () => {
  try {
    const v = localStorage.getItem(PAY_KEY);
    return PAYMENT_METHODS.includes(v) ? v : 'In Hand';
  } catch { return 'In Hand'; }
};

const Chip = ({ active, onClick, dot, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
      active ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-ink'
    }`}
  >
    {dot && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dot }} />}
    {children}
  </button>
);

const Label = ({ children }) => (
  <div className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-muted">{children}</div>
);

const Sheet = ({ preset, editing, onClose, expenses, people = [], onAddExpense, onAddIncome, onAddDebt, onAddBill, onUpdateEntry, onDeleteEntry, showDebt = true }) => {
  const { categories, addCategory } = useCategories();
  const { incomeSources, addIncomeSource } = useIncomeSources();

  const editDate = editing ? localDateStr(new Date(editing.date)) : null;
  const [kind, setKind] = useState(editing ? editing.kind : (preset?.kind ?? 'expense'));
  const [amount, setAmount] = useState(editing ? String(editing.amount) : preset?.amount != null ? String(preset.amount) : '');
  const [categoryId, setCategoryId] = useState(editing?.kind === 'expense' ? editing.refId : (preset?.categoryId ?? null));   // null = not touched, use the most used
  const [sourceId, setSourceId] = useState(editing?.kind === 'income' ? editing.refId : null);
  const [personId, setPersonId] = useState(preset?.personId ?? null);
  const [debtType, setDebtType] = useState(preset?.debtType ?? 'lend');
  const [adding, setAdding] = useState(false);          // typing a new category / source / person
  const [newName, setNewName] = useState('');
  const [dateMode, setDateMode] = useState(() => {
    if (!editing) return 'today';
    const now = new Date();
    if (editDate === localDateStr(now)) return 'today';
    if (editDate === localDateStr(addDays(now, -1))) return 'yesterday';
    if (editDate === localDateStr(addDays(now, 1))) return 'tomorrow';
    return 'custom';
  });
  const [customDate, setCustomDate] = useState(editDate || localDateStr());
  const [note, setNote] = useState(editing ? editing.note : (preset?.note ?? ''));
  const [payment, setPayment] = useState(() => (editing ? editing.paymentMethod : (preset?.paymentMethod ?? readPayment())));
  const [showMore, setShowMore] = useState(Boolean(editing && (editing.note || editing.paymentMethod !== 'In Hand')));

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sortedCategories = useMemo(
    () => sortByUsage(categories, expenses.slice(0, 150), (e) => e.categoryId),
    [categories, expenses],
  );
  const repeats = useMemo(() => recentRepeats(expenses), [expenses]);

  const selectedCategory = adding ? 'new' : (categoryId ?? sortedCategories[0]?.id ?? 'new');
  const selectedSource = adding ? 'new' : (sourceId ?? incomeSources[0]?.id ?? 'new');
  const selectedPerson = adding
    ? 'new'
    : (personId ?? (people.length === 1 ? people[0].id : people.length === 0 ? 'new' : null));

  const dateStr = dateMode === 'today'
    ? localDateStr()
    : dateMode === 'yesterday' ? localDateStr(addDays(new Date(), -1))
    : dateMode === 'tomorrow' ? localDateStr(addDays(new Date(), 1)) : customDate;
  const isFuture = dateStr > localDateStr();
  // A new expense dated in the future is a bill still to pay: it goes to Plan, not into spending.
  const asBill = isFuture && kind === 'expense' && !editing && Boolean(onAddBill);

  const value = Math.round(parseFloat(amount) * 100) / 100;
  const needsName = (kind === 'expense' && selectedCategory === 'new')
    || (kind === 'income' && selectedSource === 'new')
    || (kind === 'debt' && selectedPerson === 'new');
  const canSave = Number.isFinite(value) && value > 0
    && (!needsName || newName.trim().length > 0)
    && (kind !== 'debt' || selectedPerson !== null);

  const switchKind = (k) => { setKind(k); setAdding(false); setNewName(''); };

  const applyRepeat = (r) => {
    setKind('expense'); setAdding(false);
    setAmount(String(r.amount)); setCategoryId(r.categoryId);
    setNote(r.note); setPayment(r.paymentMethod);
  };

  const fail = () => toast.error('Could not save. Check your connection and try again.');

  const submit = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    const date = editing && dateStr === editDate ? editing.date : dateStrToISO(dateStr);
    const trimmedNote = note.trim();
    try {
      if (!editing) localStorage.setItem(PAY_KEY, payment);
    } catch { /* private mode: ignore */ }

    // Only creating a new category/source needs a round trip for its id; everything else
    // is written without waiting, so saving also works while offline.
    if (kind === 'expense') {
      let id = selectedCategory; let name; let colorHex;
      if (id === 'new') {
        name = newName.trim(); colorHex = randomColor();
        try { id = await addCategory({ name, colorHex }); } catch { return fail(); }
      } else {
        const c = categories.find((x) => x.id === id); name = c?.name || ''; colorHex = c?.colorHex;
      }
      if (asBill) {
        Promise.resolve(onAddBill({
          name: trimmedNote || name, amount: value, categoryId: id, categoryName: name, colorHex,
          frequency: 'once', nextDate: dateStr, autoAdd: false,
        })).catch(fail);
        toast.success(`Saved as an upcoming bill for ${new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`);
        onClose();
        return;
      }
      const payload = { amount: value, note: trimmedNote, categoryId: id, categoryName: name, colorHex, paymentMethod: payment, date, ...(!editing && preset?.recurringId ? { recurringId: preset.recurringId } : {}) };
      Promise.resolve(editing ? onUpdateEntry(editing, payload) : onAddExpense(payload)).catch(fail);
      toast.success(editing ? 'Changes saved' : `Saved ${formatInr(value)} to ${name}`);
    } else if (kind === 'income') {
      let id = selectedSource; let name; let colorHex;
      if (id === 'new') {
        name = newName.trim(); colorHex = randomColor();
        try { id = await addIncomeSource({ name, colorHex }); } catch { return fail(); }
      } else {
        const s = incomeSources.find((x) => x.id === id); name = s?.name || ''; colorHex = s?.colorHex;
      }
      const payload = { amount: value, note: trimmedNote, sourceId: id, sourceName: name, colorHex, paymentMethod: payment, date };
      Promise.resolve(editing ? onUpdateEntry(editing, payload) : onAddIncome(payload)).catch(fail);
      toast.success(editing ? 'Changes saved' : `Saved ${formatInr(value)} from ${name}`);
    } else {
      const person = people.find((p) => p.id === selectedPerson);
      Promise.resolve(onAddDebt({
        type: debtType, amount: value, note: trimmedNote, date,
        personId: selectedPerson, newPersonName: selectedPerson === 'new' ? newName.trim() : null,
      })).catch(fail);
      const who = person?.name || newName.trim();
      toast.success(debtType === 'lend' ? `Lent ${formatInr(value)} to ${who}` : `You owe ${who} ${formatInr(value)}`);
    }
    onClose();
  };

  const accent = kind === 'income' || (kind === 'debt' && debtType === 'lend') ? 'bg-money-in' : kind === 'debt' ? 'bg-money-out' : 'bg-brand';
  const saveLabel = asBill ? 'Save as upcoming bill' : editing ? 'Save changes' : kind === 'expense' ? 'Save expense' : kind === 'income' ? 'Save money in' : 'Save entry';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Add entry"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl bg-surface text-ink shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center gap-2 px-5 pt-5">
          {editing ? (
            <h2 className="flex-1 pl-1 text-lg font-bold">{editing.kind === 'expense' ? 'Edit expense' : 'Edit money in'}</h2>
          ) : (
          <div role="tablist" aria-label="Entry type" className="flex flex-1 gap-1 rounded-2xl bg-app p-1">
            {KINDS.filter((k) => showDebt || k.key !== 'debt' || kind === 'debt').map((k) => (
              <button
                key={k.key}
                type="button"
                role="tab"
                aria-selected={kind === k.key}
                onClick={() => switchKind(k.key)}
                className={`flex-1 rounded-xl py-2 text-sm font-bold transition-colors ${kind === k.key ? 'bg-surface text-brand-ink shadow-sm' : 'text-muted'}`}
              >
                {k.label}
              </button>
            ))}
          </div>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-muted">₹</span>
            <input
              autoFocus
              inputMode="decimal"
              aria-label="Amount"
              value={amount}
              onChange={(e) => setAmount(cleanAmount(e.target.value))}
              maxLength={10}
              placeholder="0"
              className="w-full bg-transparent text-5xl font-extrabold tracking-tight text-ink outline-none placeholder:text-line"
            />
          </div>

          {!editing && kind === 'expense' && repeats.length > 0 && amount === '' && (
            <>
              <Label>Log it again</Label>
              <div className="flex flex-wrap gap-2">
                {repeats.map((r) => (
                  <Chip key={`${r.categoryId}-${r.amount}`} dot={r.colorHex} onClick={() => applyRepeat(r)}>
                    {r.categoryName} <b>{formatInr(r.amount)}</b>
                  </Chip>
                ))}
              </div>
            </>
          )}

          {kind === 'debt' && (
            <>
              <Label>What happened</Label>
              <div className="flex gap-2">
                <Chip active={debtType === 'lend'} onClick={() => setDebtType('lend')}>I lent</Chip>
                <Chip active={debtType === 'owe'} onClick={() => setDebtType('owe')}>I owe</Chip>
              </div>
              <Label>Who</Label>
              <div className="flex flex-wrap gap-2">
                {people.map((p) => (
                  <Chip key={p.id} active={selectedPerson === p.id} onClick={() => { setPersonId(p.id); setAdding(false); }}>{p.name}</Chip>
                ))}
                <Chip active={selectedPerson === 'new'} onClick={() => { setAdding(true); setPersonId(null); }}><Plus size={14} />New person</Chip>
              </div>
            </>
          )}

          {kind === 'expense' && (
            <>
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {sortedCategories.map((c) => (
                  <Chip key={c.id} dot={c.colorHex} active={selectedCategory === c.id} onClick={() => { setCategoryId(c.id); setAdding(false); }}>{c.name}</Chip>
                ))}
                <Chip active={selectedCategory === 'new'} onClick={() => setAdding(true)}><Plus size={14} />New</Chip>
              </div>
            </>
          )}

          {kind === 'income' && (
            <>
              <Label>From</Label>
              <div className="flex flex-wrap gap-2">
                {incomeSources.map((s) => (
                  <Chip key={s.id} dot={s.colorHex} active={selectedSource === s.id} onClick={() => { setSourceId(s.id); setAdding(false); }}>{s.name}</Chip>
                ))}
                <Chip active={selectedSource === 'new'} onClick={() => setAdding(true)}><Plus size={14} />New</Chip>
              </div>
            </>
          )}

          {needsName && (
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              aria-label={kind === 'debt' ? 'New person name' : 'New name'}
              placeholder={kind === 'debt' ? 'Name' : kind === 'income' ? 'e.g. Tuition' : 'e.g. Groceries'}
              className="mt-3 w-full rounded-2xl border border-line bg-app px-4 py-3 text-base outline-none focus:border-brand"
            />
          )}

          <Label>Date</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={dateMode === 'today'} onClick={() => setDateMode('today')}>Today</Chip>
            <Chip active={dateMode === 'yesterday'} onClick={() => setDateMode('yesterday')}>Yesterday</Chip>
            <Chip active={dateMode === 'tomorrow'} onClick={() => setDateMode('tomorrow')}>Tomorrow</Chip>
            <Chip active={dateMode === 'custom'} onClick={() => setDateMode('custom')}>Pick date</Chip>
            {dateMode === 'custom' && (
              <input
                type="date"
                aria-label="Date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value || localDateStr())}
                className="min-h-10 rounded-full border border-line bg-surface px-3 text-sm font-semibold outline-none focus:border-brand"
              />
            )}
          </div>

          {isFuture && (
            <p className="mt-2 text-xs text-muted">
              {(() => {
                const day = new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                if (asBill) return `Not paid yet? It will be saved as an upcoming bill for ${day}, with a reminder and a Paid button in Plan. Already paid? Pick Today.`;
                if (kind === 'expense') return `Dated ${day}, so it counts as spent only from that day. Already paid? Use today's date.`;
                return `Dated ${day}. It shows under Coming up and counts from that day.`;
              })()}
            </p>
          )}

          <button type="button" onClick={() => setShowMore((v) => !v)} aria-expanded={showMore} className="mt-5 text-sm font-bold text-brand-ink">
            {showMore ? 'Hide note and payment' : 'Add note and payment'}
          </button>
          {showMore && (
            <div className="mt-3">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                aria-label="Note"
                placeholder="Note (optional)"
                maxLength={120}
                className="w-full rounded-2xl border border-line bg-app px-4 py-3 text-base outline-none focus:border-brand"
              />
              {kind !== 'debt' && (
                <>
                  <Label>Paid via</Label>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <Chip key={m} active={payment === m} onClick={() => setPayment(m)}>{m}</Chip>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 border-t border-line px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          {editing && (
            <button
              type="button"
              onClick={() => { onDeleteEntry(editing); onClose(); }}
              aria-label="Delete entry"
              className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl border border-line text-money-out"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button
            type="submit"
            disabled={!canSave}
            className={`h-14 flex-1 rounded-2xl text-base font-bold text-white transition-opacity disabled:opacity-40 dark:text-app ${accent}`}
          >
            {saveLabel}{canSave ? ` · ${formatInr(value)}` : ''}
          </button>
        </div>
      </form>
    </div>
  );
};

// Mounted only while open, so every opening starts from a clean state.
export const QuickAdd = ({ isOpen, ...props }) => (isOpen ? <Sheet {...props} /> : null);
