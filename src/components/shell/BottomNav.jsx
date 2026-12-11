import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { HOME, ACTIVITY, PEOPLE, PLAN, SETTINGS, isActive } from './navItems';

// The + button always sits in the middle with two tabs on each side. The last slot is People, or Settings when People is off.
const ADD = { add: true };
const tabsFor = (showPeople) => [HOME, ACTIVITY, ADD, PLAN, showPeople ? PEOPLE : SETTINGS];

export const BottomNav = ({ onAdd, showPeople = true }) => {
  const { pathname } = useLocation();
  const tabs = tabsFor(showPeople);
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t lg:hidden border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-[72px] max-w-lg items-start justify-around px-2 pt-2">
        {tabs.map((tab) => {
          if (tab.add) {
            return (
              <button
                key="add"
                type="button"
                onClick={onAdd}
                aria-label="Add entry"
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-app bg-brand text-white shadow-lg shadow-indigo-500/30 transition-transform active:scale-95 dark:text-app"
              >
                <Plus size={26} strokeWidth={2.6} />
              </button>
            );
          }
          const active = isActive(pathname, tab);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? 'page' : undefined}
              onClick={() => { if (pathname === tab.to) window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex h-12 w-16 flex-col items-center justify-center gap-0.5 text-[11px] ${
                active ? 'font-bold text-brand' : 'font-semibold text-muted'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
