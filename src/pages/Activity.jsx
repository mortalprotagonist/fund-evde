import React from 'react';
import { AppHeader } from '../components/shell/AppHeader';
import { ExpenseView } from '../components/ExpenseTracker/ExpenseView';
import { useExpenses } from '../hooks/useExpenses';
import { exportExpenseCSV } from '../lib/exportCsv';

// Temporary: the full existing expense view (history, charts, budgets, delete).
// Step 4 replaces this with the new Activity screen.
export const Activity = () => {
  const { expenses } = useExpenses();
  return (
    <div className="relative mx-auto max-w-lg px-4 pb-28 pt-8">
      <AppHeader title="Activity" subtitle="Everything you logged" onExport={() => exportExpenseCSV(expenses)} exportTitle="Export all expenses (CSV)" />
      <ExpenseView />
    </div>
  );
};
