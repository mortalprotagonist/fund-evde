import React, { useRef, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatInr } from '../../lib/quickAdd';

const REVEAL = 144; // px of action buttons revealed by a left swipe

// One entry. Tap = edit. Swipe left (or use the buttons) = Edit / Delete.
export const EntryRow = ({ entry, open, onOpen, onClose, onTap, onEdit, onDelete, planned }) => {
  const [dx, setDx] = useState(null);
  const start = useRef(null);
  const moved = useRef(false);

  const base = open ? -REVEAL : 0;
  const x = dx ?? base;
  const income = entry.kind === 'income';

  const down = (e) => { start.current = { x: e.clientX, y: e.clientY }; moved.current = false; };
  const move = (e) => {
    if (!start.current) return;
    const ddx = e.clientX - start.current.x;
    const ddy = e.clientY - start.current.y;
    if (!moved.current && Math.abs(ddx) < 8) return;
    if (!moved.current && Math.abs(ddy) > Math.abs(ddx)) { start.current = null; return; } // vertical scroll
    moved.current = true;
    setDx(Math.max(-REVEAL, Math.min(0, base + ddx)));
  };
  const up = () => {
    if (dx !== null) { if (dx < -REVEAL / 2) onOpen(); else onClose(); }
    setDx(null);
    start.current = null;
  };
  const click = () => {
    if (moved.current) return;
    if (open) onClose(); else onTap();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className="absolute inset-y-0 right-0 flex" style={{ width: REVEAL }} aria-hidden={!open}>
        <button type="button" tabIndex={open ? 0 : -1} onClick={onEdit} aria-label="Edit entry" className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-brand text-xs font-bold text-white dark:text-app">
          <Pencil size={18} />Edit
        </button>
        <button type="button" tabIndex={open ? 0 : -1} onClick={onDelete} aria-label="Delete entry" className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-money-out text-xs font-bold text-white dark:text-app">
          <Trash2 size={18} />Delete
        </button>
      </div>
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={click}
        className="relative flex min-h-[60px] items-center gap-3 bg-surface px-3 py-2"
        style={{ transform: `translateX(${x}px)`, transition: dx === null ? 'transform 160ms ease' : 'none', touchAction: 'pan-y' }}
      >
        <span
          className="flex h-10 w-10 flex-none items-center justify-center rounded-xl text-base font-extrabold"
          style={{ backgroundColor: `${entry.colorHex || '#4F46E5'}22`, color: entry.colorHex || '#4F46E5' }}
        >
          {(entry.sub[0] || '?').toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink">{entry.title}</div>
          <div className="truncate text-xs text-muted">
            {entry.sub}{entry.paymentMethod !== 'In Hand' ? ` · ${entry.paymentMethod}` : ''}{planned ? ' · Planned' : ''}
          </div>
        </div>
        <span className={`text-[15px] font-bold ${income ? 'text-money-in' : 'text-ink'}`}>{income ? '+' : ''}{formatInr(entry.amount)}</span>
      </div>
    </div>
  );
};
