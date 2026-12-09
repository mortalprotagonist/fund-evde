import React from 'react';
import { LogOut, Download } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export const AppHeader = ({ title = 'Fund Evde', subtitle = 'Personal finance tracker', onExport, exportTitle }) => {
  const { currentUser, logout } = useAuth();
  const btn = 'flex items-center justify-center rounded-xl p-2 text-gray-500 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm transition-all';
  return (
    <header className="mb-7 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src="/logo.svg" alt="" className="h-10 w-10 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none" />
        <div>
          <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">{title}</h1>
          <p className="text-xs font-medium text-gray-400 dark:text-zinc-600 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-1.5">
        <ThemeToggle />
        {onExport && (
          <button type="button" onClick={onExport} title={exportTitle} aria-label={exportTitle} className={`${btn} hover:border-indigo-200 hover:text-indigo-600 dark:hover:text-indigo-400`}>
            <Download size={18} />
          </button>
        )}
        <button type="button" onClick={logout} title="Logout" aria-label="Logout" className={`${btn} hover:border-rose-200 hover:text-rose-500 dark:hover:text-rose-400`}>
          <LogOut size={18} />
        </button>
        <div className="ml-0.5 h-9 w-9 overflow-hidden rounded-xl border-2 border-indigo-100 dark:border-indigo-900/50 shadow-md shadow-indigo-100/50 dark:shadow-none">
          <img src={currentUser?.photoURL || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'} alt="Avatar" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        </div>
      </div>
    </header>
  );
};
