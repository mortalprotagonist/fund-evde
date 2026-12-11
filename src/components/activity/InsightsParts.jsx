import React, { useState } from 'react';
import { formatInr } from '../../lib/quickAdd';
import { BARS_TITLE } from '../../lib/insights';

export const Card = ({ title, children, label }) => (
  <section aria-label={label || title} className="rounded-[22px] border border-line bg-surface p-4">
    {title && <h2 className="mb-3 text-[15px] font-bold text-ink">{title}</h2>}
    {children}
  </section>
);

export const Bars = ({ bars, gran }) => {
  const [picked, setPicked] = useState(null);
  const max = Math.max(...bars.map((b) => b.amount), 1);
  const topIdx = bars.reduce((best, b, i) => (b.amount > (bars[best]?.amount ?? 0) ? i : best), -1);
  const sel = picked != null ? bars[picked] : null;
  const labelEvery = bars.length <= 12 ? 1 : bars.length <= 31 ? 5 : 1;

  return (
    <>
      <p className="mb-2 min-h-5 text-sm text-muted" aria-live="polite">
        {sel ? <><b className="text-ink">{sel.full}</b> · {formatInr(sel.amount)}</> : 'Tap a bar to see the amount.'}
      </p>
      <div className="flex h-32 items-end gap-[3px]" role="group" aria-label={BARS_TITLE[gran]}>
        {bars.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked(picked === i ? null : i)}
            aria-label={`${b.full}: ${formatInr(b.amount)}`}
            aria-pressed={picked === i}
            className="flex h-full min-w-0 flex-1 items-end"
          >
            <span
              className={`block w-full rounded-t-[4px] ${b.future ? 'bg-line' : picked === i ? 'bg-brand' : i === topIdx ? 'bg-gold' : 'bg-brand/40'}`}
              style={{ height: `${b.amount > 0 ? Math.max(4, Math.round((b.amount / max) * 100)) : 2}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-[3px]" aria-hidden="true">
        {bars.map((b, i) => (
          <span key={i} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center text-[10px] text-muted">
            {i % labelEvery === 0 ? b.label : ''}
          </span>
        ))}
      </div>
    </>
  );
};

