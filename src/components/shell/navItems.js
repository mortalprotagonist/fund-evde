import { House, ListChecks, Layers, Settings as SettingsIcon, Users } from 'lucide-react';

// Shared by the bottom bar (phones) and the sidebar (desktop). `match` lists extra path prefixes that keep an item highlighted.
export const HOME = { to: '/', label: 'Home', icon: House };
export const ACTIVITY = { to: '/activity', label: 'Activity', icon: ListChecks };
export const PEOPLE = { to: '/people', label: 'People', icon: Users, match: ['/person/'] };
export const PLAN = { to: '/plan', label: 'Plan', icon: Layers };
export const SETTINGS = { to: '/settings', label: 'Settings', icon: SettingsIcon };

export const isActive = (pathname, tab) => {
  if (tab.to === '/') return pathname === '/';
  if (pathname === tab.to || pathname.startsWith(`${tab.to}/`)) return true;
  return (tab.match || []).some((p) => pathname.startsWith(p));
};
