import React, { useEffect, useRef, useState } from 'react';
import { formatInr } from '../../lib/quickAdd';
import { nameKey } from '../../lib/categoryBudgets';

const NUDGE_KEY = 'fe-chips-nudged';

// A row of category chips that swipes sideways. Two hints that it scrolls: a soft fade on the right edge while more
// chips are hidden, and one small nudge (slide left, settle back) the first time it is shown in a browser session.
// The nudge is skipped when the phone asks for reduced motion, and stops as soon as the person touches the row.
export const CategoryChips = ({ cats, activeCategory = '', onPick }) => {
  const rowRef = useRef(null);
  const lastRef = useRef(null);
  const timers = useRef([]);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const row = rowRef.current;
    const last = lastRef.current;
    if (!row || !last || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([en]) => setAtEnd(en.isIntersecting), { root: row, threshold: 0.98 });
    io.observe(last);
    return () => io.disconnect();
  }, [cats.length]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let seen = false;
    try { seen = sessionStorage.getItem(NUDGE_KEY) === '1'; } catch { /* storage can be unavailable */ }
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (seen || calm || row.scrollWidth <= row.clientWidth + 8) return undefined;
    try { sessionStorage.setItem(NUDGE_KEY, '1'); } catch { /* ignore */ }
    timers.current = [
      setTimeout(() => row.scrollTo({ left: 48, behavior: 'smooth' }), 600),
      setTimeout(() => row.scrollTo({ left: 0, behavior: 'smooth' }), 1100),
    ];
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const stopNudge = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  return (
    <div className="relative">
      <div
        ref={rowRef}
        onPointerDown={stopNudge}
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 hide-scrollbar lg:-mx-8 lg:px-8"
      >
        {cats.map((c, i) => {
          const pickable = onPick && c.id !== '__other';
          const on = activeCategory && nameKey(activeCategory) === nameKey(c.name);
          const body = (
            <>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ backgroundColor: c.colorHex }} />
                <span className="max-w-[110px] truncate">{c.name}</span>
              </span>
              <span className="mt-1 block text-[15px] font-extrabold text-ink">{formatInr(c.amount)}</span>
              <span className="text-xs text-muted">{c.pct}% of spending</span>
            </>
          );
          const base = `flex-none rounded-2xl border px-3 py-2.5 text-left ${on ? 'border-brand bg-brand-soft' : 'border-line bg-surface'}`;
          const ref = i === cats.length - 1 ? lastRef : undefined;
          return pickable ? (
            <button key={c.id} ref={ref} type="button" aria-pressed={Boolean(on)} onClick={() => onPick(on ? '' : c.name)} className={base}>{body}</button>
          ) : (
            <div key={c.id} ref={ref} className={base}>{body}</div>
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 -mr-5 w-10 bg-gradient-to-l from-app to-transparent transition-opacity lg:-mr-8 ${atEnd ? 'opacity-0' : 'opacity-100'}`}
      />
    </div>
  );
};
