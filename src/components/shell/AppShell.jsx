import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { QuickAdd } from './QuickAdd';
import { Onboarding } from './Onboarding';
import { usePeople, useTransactions } from '../../hooks/useFirestore';
import { useExpenses, useIncomes, useBudgets } from '../../hooks/useExpenses';
import { useSettings } from '../../hooks/useSettings';
import { useRecurring } from '../../hooks/useRecurring';
import { setAmountsHidden } from '../../lib/quickAdd';
import { toast } from '../../lib/toast';

// Layout for every signed-in screen: page content, bottom tabs, and the quick-add sheet.
export const AppShell = () => {
  const { currentUser } = useAuth();
  const { people, addPerson, loading: peopleLoading } = usePeople();
  const { recordTransaction } = useTransactions();
  const { expenses, trashed, addExpense, loading: expensesLoading } = useExpenses();
  const { incomes, addIncome, loading: incomesLoading } = useIncomes();
  const { budgets, setBudget, loading: budgetsLoading } = useBudgets();
  const { settings, exists, loading: settingsLoading, saveSettings } = useSettings();
  const { rules, loading: rulesLoading, advance, runDue, addRule } = useRecurring();
  const ranDue = useRef(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [preset, setPreset] = useState(null);
  const openAdd = (p = null) => { setPreset(p); setAddOpen(true); };

  // Desktop shortcut: press N to add an entry (not while typing, or while a sheet is open).
  // A new page opens at the top (changing only the query, like the period or a filter, keeps the scroll).
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      setPreset(null);
      setAddOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Bills set to "add automatically" turn into expenses once, when the app opens after they came due.
  useEffect(() => {
    if (ranDue.current || rulesLoading || expensesLoading) return;
    ranDue.current = true;
    runDue(new Set([...expenses, ...(trashed || [])].map((e) => e.id)));
  }, [rulesLoading, expensesLoading, expenses, trashed, runDue]);

  // An expense saved from a bill's Paid button also moves that bill to its next due date.
  const handleAddExpense = (data) => {
    const rule = data.recurringId ? rules.find((r) => r.id === data.recurringId) : null;
    if (rule) Promise.resolve(advance(rule)).catch(() => toast.error('Saved, but could not update the bill. Check Plan.'));
    return addExpense(data);
  };

  const handleAddDebt = async (data) => {
    const personId = data.personId === 'new'
      ? await addPerson({ name: data.newPersonName })
      : data.personId;
    // One atomic write: the transaction and the person's balance change together.
    await recordTransaction({ personId, amount: data.amount, type: data.type, note: data.note, date: data.date });
  };

  // Only a brand new account (no settings yet and nothing logged) sees the welcome questions.
  const loaded = !settingsLoading && !peopleLoading && !expensesLoading && !incomesLoading && !budgetsLoading;
  // Wait a moment after loading: a new device can briefly report empty lists before saved data arrives.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!loaded) return undefined;
    const t = setTimeout(() => setSettled(true), 1200);
    return () => clearTimeout(t);
  }, [loaded]);
  const isNew = loaded && settled && !exists && !onboardingDone && expenses.length === 0 && incomes.length === 0 && people.length === 0 && budgets.length === 0;

  const finishOnboarding = ({ usage, limit, lendBorrow }) => {
    setOnboardingDone(true);
    const fail = (e) => toast.error(`Could not save your choices (${e?.code || 'error'}). You can set them in Settings.`);
    Promise.resolve(saveSettings({ usage, lendBorrow, hideAmounts: false })).catch(fail);
    if (limit > 0) Promise.resolve(setBudget('monthly', limit)).catch(fail);
  };

  // Masks amounts everywhere; remounting the page makes every screen pick up the change.
  setAmountsHidden(settings.hideAmounts);

  return (
    <div className="relative isolate min-h-screen bg-app text-ink">
      {/* A soft indigo glow behind the top of every screen: gives the plain background some warmth. Decorative only. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(129,140,248,0.14),transparent_70%)]" />
      <Sidebar onAdd={() => openAdd()} showPeople={settings.lendBorrow} />
      <main className="lg:pl-60">
        <Outlet key={settings.hideAmounts ? 'hidden' : 'shown'} context={{ openAdd, settings, saveSettings }} />
      </main>
      <BottomNav onAdd={() => openAdd()} showPeople={settings.lendBorrow} />
      {isNew && currentUser && <Onboarding onDone={finishOnboarding} />}
      <QuickAdd
        isOpen={addOpen}
        preset={preset}
        onClose={() => setAddOpen(false)}
        expenses={expenses}
        people={people}
        onAddExpense={handleAddExpense}
        onAddIncome={addIncome}
        onAddDebt={handleAddDebt}
        onAddBill={addRule}
        showDebt={settings.lendBorrow}
      />
    </div>
  );
};
