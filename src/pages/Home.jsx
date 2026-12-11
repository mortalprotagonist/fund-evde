import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ChevronRight, Eye, EyeOff, PiggyBank, Repeat } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationBanner } from '../components/NotificationBanner';
import { NotificationPrompt } from '../components/NotificationPrompt';
import { InstallCard } from '../components/InstallCard';
import { useRecurring } from '../hooks/useRecurring';
import { dueLabel, dueSoon } from '../lib/recurring';
import { useCategoryBudgets } from '../hooks/useCategoryBudgets';
import { budgetRows, needsAttention } from '../lib/categoryBudgets';
import { LimitCircle } from '../components/home/LimitCircle';
import { useExpenses, useIncomes, useBudgets } from '../hooks/useExpenses';
import { AccountMenu } from '../components/shell/AccountMenu';
import { LimitSheet } from '../components/shell/LimitSheet';
import { homeStats, recentEntries, greeting } from '../lib/homeStats';
import { recentRepeats, formatInr, localDateStr } from '../lib/quickAdd';
import { exportExpenseCSV } from '../lib/exportCsv';
import { toast } from '../lib/toast';

const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const SectionHead = ({ title, to }) => (
  <div className="flex items-center justify-between">
    <h2 className="text-[15px] font-bold text-ink">{title}</h2>
    <Link to={to} state={{ backTo: '/', backLabel: 'Home' }} className="text-[13px] font-bold text-brand-ink">See all</Link>
  </div>
);

export const Home = () => {
  const { currentUser } = useAuth();
  const { openAdd, settings, saveSettings } = useOutletContext();
  const { expenses, loading: expensesLoading } = useExpenses();
  const { incomes } = useIncomes();
  const { budgets, setBudget, deleteBudget, loading: budgetsLoading } = useBudgets();
  const [limitOpen, setLimitOpen] = useState(false);
  const navigate = useNavigate();
  const { rules } = useRecurring();
  const billsDue = useMemo(() => dueSoon(rules, localDateStr(), 7), [rules]);
  const { budgets: catBudgets } = useCategoryBudgets();
  const watch = useMemo(() => needsAttention(budgetRows(catBudgets, expenses)), [catBudgets, expenses]);
  const { notifications } = useNotifications({ expenses, budgets, timeFrame: 'monthly' });
  // The hero already shows limit progress calmly, so only the daily reminder and streak banners are kept.
  const banners = useMemo(() => notifications.filter((n) => n.type === 'reminder' || n.type === 'success'), [notifications]);

  const limit = budgets.find((b) => b.timeFrame === 'monthly')?.amount || 0;
  const stats = useMemo(() => homeStats(expenses, limit), [expenses, limit]);
  const repeats = useMemo(() => recentRepeats(expenses.filter((e) => new Date(e.date) <= new Date())), [expenses]);
  const recent = useMemo(() => recentEntries(expenses, incomes), [expenses, incomes]);
  const coming = stats.upcoming.slice(0, 2);

  const name = currentUser?.displayName?.split(' ')[0] || currentUser?.email?.split('@')[0] || '';
  const ready = !expensesLoading && !budgetsLoading;

  const saveLimit = (value) => {
    Promise.resolve(setBudget('monthly', value)).catch(() => toast.error('Could not save the limit. Try again.'));
  };

  const removeLimit = () => {
    Promise.resolve(deleteBudget('monthly')).catch(() => toast.error('Could not remove the limit. Try again.'));
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-5xl lg:px-8 lg:pb-12 lg:pt-8">
      <header className="flex items-center justify-between">
        <div>
          <div className="text-[13px] font-semibold text-muted">{greeting()}</div>
          <div className="text-[22px] font-extrabold tracking-tight text-ink">{name}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => Promise.resolve(saveSettings({ hideAmounts: !settings.hideAmounts })).catch((e) => toast.error(`Could not save that (${e?.code || 'error'}). Try again.`))}
            aria-label={settings.hideAmounts ? 'Show amounts' : 'Hide amounts'}
            aria-pressed={settings.hideAmounts}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted"
          >
            {settings.hideAmounts ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          <AccountMenu onExport={() => exportExpenseCSV(expenses)} />
        </div>
      </header>

      <InstallCard show={ready && expenses.length > 0} />
      <NotificationPrompt />
      <NotificationBanner notifications={banners} />

      {/* One column on phones. On desktop: money and warnings on the left, lists on the right. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-5 lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4 lg:col-span-3">
      {ready
        ? <LimitCircle s={stats} onEditLimit={() => setLimitOpen(true)} onOpen={() => navigate('/activity', { state: { backTo: '/', backLabel: 'Home' } })} />
        : <div className="h-[320px] animate-pulse rounded-[28px] bg-line" aria-hidden="true" />}

      {ready && expenses.length === 0 && incomes.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-4 text-center text-sm text-muted">
          Nothing here yet. Tap <b className="text-ink">+</b> to log your first expense. It takes about five seconds.
        </p>
      )}

      {billsDue.length > 0 && (
        <Link to="/plan" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
          <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${dueLabel(billsDue[0].nextDate).tone === 'late' ? 'bg-money-out/10 text-money-out' : 'bg-brand-soft text-brand-ink'}`}><Repeat size={18} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">{billsDue[0].name} · {formatInr(billsDue[0].amount)}</span>
            <span className="block text-xs text-muted">{dueLabel(billsDue[0].nextDate).text}{billsDue.length > 1 ? ` · and ${billsDue.length - 1} more` : ''}</span>
          </span>
          <ChevronRight size={18} className="text-muted" aria-hidden="true" />
        </Link>
      )}

      {watch.length > 0 && (
        <Link to="/plan?view=budgets" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
          <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${watch[0].state === 'over' ? 'bg-money-out/10 text-money-out' : 'bg-gold/20 text-ink'}`}><PiggyBank size={18} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">
              {watch[0].state === 'over' ? `${watch[0].name} is over budget` : `${watch[0].name} budget is ${watch[0].pct}% used`}
            </span>
            <span className="block text-xs text-muted">
              {watch[0].state === 'over' ? `${formatInr(watch[0].over)} over ${formatInr(watch[0].limit)}` : `${formatInr(watch[0].left)} left of ${formatInr(watch[0].limit)}`}{watch.length > 1 ? ` · and ${watch.length - 1} more` : ''}
            </span>
          </span>
          <ChevronRight size={18} className="text-muted" aria-hidden="true" />
        </Link>
      )}

      {repeats.length > 0 && (
        <section aria-label="Repeat a recent entry" className="flex flex-col gap-2">
          <h2 className="text-[15px] font-bold text-ink">Log it again</h2>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 hide-scrollbar lg:mx-0 lg:flex-wrap lg:px-0">
            {repeats.map((r) => (
              <button
                key={`${r.categoryId}-${r.amount}`}
                type="button"
                onClick={() => openAdd(r)}
                className="flex h-11 flex-none items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-sm font-semibold text-ink"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.colorHex }} />
                {r.categoryName}
                <b className="font-extrabold">{formatInr(r.amount)}</b>
              </button>
            ))}
          </div>
        </section>
      )}

      </div>
      <div className="flex flex-col gap-4 lg:col-span-2">
      {coming.length > 0 && (
        <section aria-label="Coming up" className="flex flex-col gap-0.5">
          <SectionHead title="Coming up" to="/activity" />
          {coming.map((e) => (
            <div key={e.id} className="flex h-14 items-center gap-3">
              <span className="flex h-11 w-11 flex-none flex-col items-center justify-center rounded-[14px] bg-brand-soft leading-none text-brand-ink">
                <b className="text-[15px]">{new Date(e.date).getDate()}</b>
                <span className="text-[10px] font-bold uppercase">{new Date(e.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink">{e.note || e.categoryName}</div>
                <div className="text-xs text-muted">{e.categoryName}{e.paymentMethod && e.paymentMethod !== 'In Hand' ? ` · ${e.paymentMethod}` : ''}</div>
              </div>
              <span className="text-[15px] font-bold text-ink">{formatInr(e.amount)}</span>
            </div>
          ))}
        </section>
      )}

      {recent.length > 0 && (
        <section aria-label="Recent" className="flex flex-col gap-0.5">
          <SectionHead title="Recent" to="/activity" />
          {recent.map((r) => (
            <div key={r.id} className="flex h-[52px] items-center gap-3">
              <span
                className="flex h-10 w-10 flex-none items-center justify-center rounded-xl text-base font-extrabold"
                style={{ backgroundColor: `${r.colorHex || '#4F46E5'}22`, color: r.colorHex || '#4F46E5' }}
              >
                {(r.sub[0] || '?').toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink">{r.title}</div>
                <div className="text-xs text-muted">{r.sub} · {fmtDay(r.date)}</div>
              </div>
              <span className={`text-[15px] font-bold ${r.income ? 'text-money-in' : 'text-ink'}`}>{r.income ? '+' : ''}{formatInr(r.amount)}</span>
            </div>
          ))}
        </section>
      )}

      </div>
      </div>

      {limitOpen && <LimitSheet current={limit} onSave={saveLimit} onRemove={removeLimit} onClose={() => setLimitOpen(false)} />}
    </div>
  );
};
