import React from 'react';
import { ChevronRight } from 'lucide-react';
import { formatInr } from '../../lib/quickAdd';
import { circleFill, circleFontPx } from '../../lib/homeStats';

const WAVE = 'M0 8 Q25 -2 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 V230 H0 Z';

// The big card on Home: a circle that fills like a glass with the part of the monthly limit still left.
// The amount stays readable at any fill level because the water is a soft tint, not a solid colour.
export const LimitCircle = ({ s, onEditLimit, onOpen }) => {
  const over = s.state === 'over';
  const track = s.state === 'track';
  const frac = circleFill(s);
  const near = !over && !track && frac < 0.15;
  const y = 196 - 192 * frac; // top of the water in the 200 x 200 drawing
  const water = near ? 'fill-gold/45' : 'fill-brand/30';
  const waterBack = near ? 'fill-gold/25' : 'fill-brand/15';

  const big = over ? `${formatInr(Math.round(s.over))} over` : formatInr(Math.round(track ? s.spent : s.left));
  const label = track ? `Spent in ${s.monthName}` : over ? `Over your ${s.monthName} limit` : `Left in ${s.monthName}`;
  const small = track
    ? `${s.count} ${s.count === 1 ? 'entry' : 'entries'}`
    : over ? `Resets on ${s.resetLabel}` : `${formatInr(s.perDay)}/day · ${s.daysLeft} ${s.daysLeft === 1 ? 'day' : 'days'}`;
  const aria = track
    ? `${formatInr(s.spent)} spent in ${s.monthName}. No limit set. Open activity`
    : over
      ? `${formatInr(s.over)} over your limit. Open activity`
      : `${Math.round(frac * 100)} percent of your limit left, ${formatInr(s.left)}. Open activity`;

  const open = {
    role: 'link',
    tabIndex: 0,
    onClick: onOpen,
    onKeyDown: (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } },
  };

  return (
    <section {...open} aria-label={aria} className="relative flex cursor-pointer flex-col items-center gap-3 rounded-[28px] border border-line bg-surface px-5 pb-4 pt-5 shadow-sm transition-transform active:scale-[0.99]">
      <ChevronRight size={20} aria-hidden="true" className="absolute right-3 top-5 text-muted/50" />
      <div className="relative h-[196px] w-[196px]" aria-hidden="true">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs><clipPath id="fe-limit-clip"><circle cx="100" cy="100" r="96" /></clipPath></defs>
          <circle cx="100" cy="100" r="97" className={`fill-app ${over ? 'stroke-money-out' : 'stroke-line'}`} strokeWidth={over ? 3 : 2} strokeDasharray={track ? '5 6' : undefined} />
          {frac > 0 && (
            <g clipPath="url(#fe-limit-clip)">
              <g className="fe-rise" style={{ '--y': `${y}px`, transform: `translateY(${y}px)` }}>
                <g className="fe-wave-slow"><path d={WAVE} transform="translate(-50 -4)" className={waterBack} /></g>
                <g className="fe-wave"><path d={WAVE} className={water} /></g>
              </g>
            </g>
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className={`text-[11px] font-semibold ${over ? 'text-money-out' : 'text-muted'}`}>{label}</span>
          <span className={`font-extrabold leading-tight tracking-tight ${over ? 'text-money-out' : 'text-ink'}`} style={{ fontSize: `${circleFontPx(big)}px` }}>{big}</span>
          <span className="mt-0.5 text-[11px] text-muted">{small}</span>
        </div>
      </div>
      <div className="flex w-full items-center justify-center gap-3">
        {!track && s.streak >= 2 && <span className="rounded-[10px] bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-ink">{s.streak}-day streak</span>}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onEditLimit(); }}
          className="min-h-9 px-1 text-xs font-bold text-brand-ink underline underline-offset-2"
        >
          {track ? 'Set a monthly limit' : 'Edit limit'}
        </button>
      </div>
    </section>
  );
};
