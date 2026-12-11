import React from 'react';
import { Plus } from 'lucide-react';

// Title and a one-line status for one section of Plan, plus a compact Add button.
export const SectionHeader = ({ title, meta, alert = false, onAdd, addLabel, disabled = false }) => (
  <div className="flex items-end justify-between gap-3">
    <div className="min-w-0">
      <h2 className="text-[17px] font-extrabold tracking-tight text-ink">{title}</h2>
      {meta && <p className={`mt-0.5 truncate text-xs ${alert ? 'font-semibold text-money-out' : 'text-muted'}`}>{meta}</p>}
    </div>
    <button
      type="button"
      onClick={onAdd}
      disabled={disabled}
      aria-label={addLabel}
      className="flex h-10 flex-none items-center gap-1 rounded-xl border border-brand px-3 text-sm font-bold text-brand-ink disabled:opacity-40"
    >
      <Plus size={16} aria-hidden="true" />Add
    </button>
  </div>
);

// "Show all 9" / "Show less" under a list that previews its first rows.
export const ShowAll = ({ total, preview, open, onToggle }) => (
  total > preview ? (
    <button type="button" onClick={onToggle} aria-expanded={open} className="h-10 rounded-xl text-sm font-bold text-brand-ink hover:bg-brand-soft">
      {open ? 'Show less' : `Show all ${total}`}
    </button>
  ) : null
);
