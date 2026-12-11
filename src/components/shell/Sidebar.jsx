import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { HOME, ACTIVITY, PEOPLE, PLAN, SETTINGS, isActive } from './navItems';

// Desktop navigation (1024px and wider). Phones use BottomNav instead.
export const Sidebar = ({ onAdd, showPeople = true }) => {
  const { pathname } = useLocation();
  const { currentUser, logout } = useAuth();
  const items = [HOME, ACTIVITY, PLAN, ...(showPeople ? [PEOPLE] : []), SETTINGS];
  const label = currentUser?.displayName || currentUser?.email || '';
  const link = (active) => `flex h-11 items-center gap-3 rounded-xl px-3 text-sm ${
    active ? 'bg-brand-soft font-bold text-brand-ink' : 'font-semibold text-muted hover:bg-app hover:text-ink'
  }`;

  return (
    <aside aria-label="Sidebar" className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-line bg-surface px-3 py-5 lg:flex">
      <Link to="/" className="mb-6 flex items-center gap-3 px-2">
        <img src="/logo.svg" alt="" className="h-9 w-9 rounded-[11px]" />
        <span className="text-lg font-extrabold tracking-tight text-ink">Fund Evde</span>
      </Link>

      <button
        type="button"
        onClick={onAdd}
        className="mb-4 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white shadow-md shadow-indigo-500/25 hover:opacity-95 dark:text-app"
      >
        <Plus size={18} strokeWidth={2.6} aria-hidden="true" />Add entry
        <kbd className="ml-1 rounded-md bg-white/20 px-1.5 text-[11px] font-bold">N</kbd>
      </button>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {items.map((tab) => {
          const active = isActive(pathname, tab);
          const Icon = tab.icon;
          return (
            <Link key={tab.to} to={tab.to} aria-current={active ? 'page' : undefined} onClick={() => { if (pathname === tab.to) window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={link(active)}>
              <Icon size={20} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
        <Link to="/trash" aria-current={pathname === '/trash' ? 'page' : undefined} className={link(pathname === '/trash')}>
          <Trash2 size={20} strokeWidth={1.9} aria-hidden="true" />Trash
        </Link>
        <div className="flex items-center gap-2 px-3 pt-2">
          <span className="min-w-0 flex-1 truncate text-xs text-muted" title={label}>{label}</span>
          <button type="button" onClick={logout} aria-label="Log out" title="Log out" className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-muted hover:bg-app hover:text-money-out">
            <LogOut size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
