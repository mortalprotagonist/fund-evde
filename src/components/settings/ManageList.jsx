import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

const COLORS = ['#4F46E5', '#0891B2', '#059669', '#D946EF', '#F59E0B', '#EF4444', '#EC4899', '#64748B', '#8B5CF6', '#10B981'];
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

// A simple list with add and delete, used for categories and income sources.
// Deleting never changes past entries: they keep their own name and colour.
export const ManageList = ({ title, hint, items, loading, onAdd, onDelete, label, confirmNote }) => {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const trimmed = name.trim();
  const duplicate = items.some((i) => i.name.toLowerCase() === trimmed.toLowerCase());
  const canAdd = trimmed.length > 0 && !duplicate && !busy;

  const submit = async (e) => {
    e.preventDefault();
    if (!canAdd) return;
    setBusy(true);
    try { await onAdd({ name: trimmed, colorHex: randomColor() }); setName(''); } finally { setBusy(false); }
  };

  const remove = async (id) => {
    setBusy(true);
    try { await onDelete(id); } finally { setBusy(false); setConfirmId(null); }
  };

  return (
    <section aria-label={title} className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-[15px] font-bold text-ink">{title}</h2>
      <p className="mt-0.5 text-xs text-muted">{hint}</p>
      {loading ? (
        <div className="mt-3 h-24 animate-pulse rounded-xl bg-line" aria-hidden="true" />
      ) : (
        <ul className="mt-3 flex flex-col">
          {items.map((i) => (
            <li key={i.id} className="flex min-h-12 flex-wrap items-center gap-x-3 border-t border-line first:border-t-0">
              <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: i.colorHex }} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{i.name}</span>
              {confirmId === i.id ? (
                <span className="flex flex-none items-center gap-1">
                  <button type="button" disabled={busy} onClick={() => remove(i.id)} className="h-9 rounded-lg px-3 text-xs font-bold text-money-out">Delete</button>
                  <button type="button" onClick={() => setConfirmId(null)} className="h-9 rounded-lg px-3 text-xs font-bold text-muted">Keep</button>
                </span>
              ) : (
                <button type="button" aria-label={`Delete ${i.name}`} onClick={() => setConfirmId(i.id)} className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-app"><X size={16} /></button>
              )}
              {confirmId === i.id && confirmNote && <p className="basis-full pb-3 text-xs text-muted">{confirmNote(i)}</p>}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="mt-2 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          placeholder={`New ${label}`}
          aria-label={`New ${label} name`}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-app px-3 text-sm text-ink outline-none focus:border-brand"
        />
        <button type="submit" disabled={!canAdd} aria-label={`Add ${label}`} className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand text-white disabled:opacity-40 dark:text-app"><Plus size={18} /></button>
      </form>
      {duplicate && <p className="mt-1 text-xs text-money-out">You already have {trimmed}.</p>}
    </section>
  );
};
