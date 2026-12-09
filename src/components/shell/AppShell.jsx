import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { QuickAdd } from './QuickAdd';
import { usePeople, useTransactions } from '../../hooks/useFirestore';
import { useExpenses, useIncomes } from '../../hooks/useExpenses';

// Layout for every signed-in screen: page content, bottom tabs, and the quick-add sheet.
export const AppShell = () => {
  const { people, addPerson } = usePeople();
  const { recordTransaction } = useTransactions();
  const { expenses, addExpense } = useExpenses();
  const { addIncome } = useIncomes();
  const [addOpen, setAddOpen] = useState(false);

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
      <BottomNav onAdd={() => setAddOpen(true)} />
      <QuickAdd
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        expenses={expenses}
        people={people}
        onAddExpense={addExpense}
        onAddIncome={addIncome}
        onAddDebt={handleAddDebt}
      />
    </div>
  );
};
