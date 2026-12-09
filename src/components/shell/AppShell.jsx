import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { QuickAdd } from './QuickAdd';
import { Onboarding } from './Onboarding';
import { usePeople, useTransactions } from '../../hooks/useFirestore';
import { useExpenses, useIncomes, useBudgets } from '../../hooks/useExpenses';
import { useSettings } from '../../hooks/useSettings';
import { setAmountsHidden } from '../../lib/quickAdd';
import { toast } from '../../lib/toast';

// Layout for every signed-in screen: page content, bottom tabs, and the quick-add sheet.
export const AppShell = () => {
  const { currentUser } = useAuth();
  const { people, addPerson, loading: peopleLoading } = usePeople();
  const { recordTransaction } = useTransactions();
  const { expenses, addExpense, loading: expensesLoading } = useExpenses();
  const { incomes, addIncome, loading: incomesLoading } = useIncomes();
  const { budgets, setBudget, loading: budgetsLoading } = useBudgets();
  const { settings, exists, loading: settingsLoading, saveSettings } = useSettings();
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [preset, setPreset] = useState(null);
  const openAdd = (p = null) => { setPreset(p); setAddOpen(true); };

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
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-ink transition-colors duration-300">
      <Outlet key={settings.hideAmounts ? 'hidden' : 'shown'} context={{ openAdd, settings, saveSettings }} />
      <BottomNav onAdd={() => openAdd()} showPeople={settings.lendBorrow} />
      {isNew && currentUser && <Onboarding onDone={finishOnboarding} />}
      <QuickAdd
        isOpen={addOpen}
        preset={preset}
        onClose={() => setAddOpen(false)}
        expenses={expenses}
        people={people}
        onAddExpense={addExpense}
        onAddIncome={addIncome}
        onAddDebt={handleAddDebt}
        showDebt={settings.lendBorrow}
      />
    </div>
  );
};
