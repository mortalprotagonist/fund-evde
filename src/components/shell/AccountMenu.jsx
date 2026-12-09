import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, LogOut, Settings as SettingsIcon, Trash2 } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';

// Avatar button with a small menu: theme, export, trash, log out.
export const AccountMenu = ({ onExport, exportLabel = 'Export expenses (CSV)' }) => {
  const { currentUser, logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const label = currentUser?.displayName || currentUser?.email || '';
  const initial = (label[0] || '?').toUpperCase();
  const row = 'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink hover:bg-app';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-[15px] font-bold text-brand-ink"
      >
        {currentUser?.photoURL
          ? <img src={currentUser.photoURL} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          : initial}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-14 z-40 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl">
            <div className="truncate px-3 pb-2 pt-1 text-xs text-muted">{currentUser?.email}</div>
            <div className={`${row} justify-between`}>
              <span>Dark mode</span>
              <ThemeToggle />
            </div>
            {onExport && (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onExport(); }} className={row}>
                <Download size={18} className="text-muted" />{exportLabel}
              </button>
            )}
            <Link to="/settings" role="menuitem" onClick={() => setOpen(false)} className={row}>
              <SettingsIcon size={18} className="text-muted" />Settings
            </Link>
            <Link to="/trash" role="menuitem" onClick={() => setOpen(false)} className={row}>
              <Trash2 size={18} className="text-muted" />Trash
            </Link>
            <button type="button" role="menuitem" onClick={logout} className={`${row} text-money-out`}>
              <LogOut size={18} />Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
};
