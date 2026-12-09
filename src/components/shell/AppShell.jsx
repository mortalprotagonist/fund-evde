import React, { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { AddSheet } from './AddSheet';
import { ExpenseForm } from '../ExpenseTracker/ExpenseForm';
import { IncomeForm } from '../ExpenseTracker/IncomeForm';
import { TransactionForm } from '../TransactionForm';
import { usePeople, useTransactions } from '../../hooks/useFirestore';
import { useExpenses, useIncomes } from '../../hooks/useExpenses';

// Layout for every signed-in screen: page content, bottom tabs, and the add flow.
export const AppShell = () => {
  const { people, addPerson } = usePeople();
  const { recordTransaction } = useTransactions();
  const { addExpense } = useExpenses();
  const { addIncome } = useIncomes();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState(null); // 'expense' | 'income' | 'debt' | null

  const closeForm = useCallback(() => setForm(null), []);
  const pick = (key) => { setSheetOpen(false); setForm(key); };

  const handleAddDebt = async (data) => {
    const personId = data.personId === 'new'
      ? await addPerson({ name: data.newPersonName })
      : data.personId;
    // One atomic write: the transaction and the person's balance change together.
    await recordTransaction({ personId, amount: data.amount, type: data.type, note: data.note, date: data.date });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-ink transition-colors duration-300">
      <Outlet />
      <BottomNav onAdd={() => setSheetOpen(true)} />
      <AddSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)} onPick={pick} />
      <ExpenseForm isOpen={form === 'expense'} onClose={closeForm} onSubmit={addExpense} />
      <IncomeForm isOpen={form === 'income'} onClose={closeForm} onSubmit={addIncome} />
      <TransactionForm isOpen={form === 'debt'} onClose={closeForm} onSubmit={handleAddDebt} people={people} />
    </div>
  );
};
