import React from 'react';
import { ChevronDown, Plus } from 'lucide-react';

// Title and a one-line status for one section of Plan, plus a compact Add button.
// On phones the header is a tappable card that opens its section (one is always open, the other shows an arrow);
// from 1024px up it is a plain heading and the section is always open.
export const SectionHeader = ({ title, meta, alert = false, open, onToggle, onAdd, addLabel, disabled = false }) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={onToggle}
      disabled={open}
      aria-expanded={open}
      className="flex min-w-0 flex-1 items-center gap-3 text-left max-lg:rounded-2xl max-lg:border max-lg:border-line max-lg:bg-surface max-lg:p-3.5 lg:pointer-events-none"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-extrabold tracking-tight text-ink">{title}</span>
        {meta && <span className={`mt-0.5 block truncate text-xs ${alert ? 'font-semibold text-money-out' : 'text-muted'}`}>{meta}</span>}
      </span>
      {/* The arrow marks the section you can open. The open one has none, since it cannot be closed. */}
      {!open && <ChevronDown size={20} aria-hidden="true" className="flex-none text-muted lg:hidden" />}
    </button>
    <button
      type="button"
      onClick={onAdd}
      disabled={disabled}
      aria-label={addLabel}
      className={`h-10 flex-none items-center gap-1 rounded-xl border border-brand px-3 text-sm font-bold text-brand-ink disabled:opacity-40 ${open ? 'flex' : 'hidden lg:flex'}`}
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
