import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TYPES = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
  { key: 'custom', label: 'Custom' },
];

export const PeriodBar = ({ type, label, onType, onStep, custom, onCustom }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center justify-between">
      {type !== 'custom' ? (
        <>
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous period" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink">
            <ChevronLeft size={20} />
          </button>
          <span className="text-base font-bold text-ink" aria-live="polite">{label}</span>
          <button type="button" onClick={() => onStep(1)} aria-label="Next period" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink">
            <ChevronRight size={20} />
          </button>
        </>
      ) : (
        <div className="flex w-full items-center gap-2">
          <input type="date" aria-label="From" value={custom.from} max={custom.to} onChange={(e) => e.target.value && onCustom({ ...custom, from: e.target.value })} className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink" />
          <span className="text-sm text-muted">to</span>
          <input type="date" aria-label="To" value={custom.to} min={custom.from} onChange={(e) => e.target.value && onCustom({ ...custom, to: e.target.value })} className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink" />
        </div>
      )}
    </div>
    <div role="tablist" aria-label="Period" className="flex gap-1 rounded-2xl bg-line/60 p-1">
      {TYPES.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={type === t.key}
          onClick={() => onType(t.key)}
          className={`flex-1 rounded-xl py-2 text-sm font-bold transition-colors ${type === t.key ? 'bg-surface text-brand-ink shadow-sm' : 'text-muted'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  </div>
);
