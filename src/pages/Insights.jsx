import React from 'react';
import { AppHeader } from '../components/shell/AppHeader';
import { ExpenseView } from '../components/ExpenseTracker/ExpenseView';
import { useExpenses } from '../hooks/useExpenses';
import { exportExpenseCSV } from '../lib/exportCsv';

// Temporary: the full existing expense view (charts, weekly/yearly budgets, categories).
// Step 7 replaces this with the new Insights screen.
export const Insights = () => {
  const { expenses } = useExpenses();
  return (
    <div className="relative mx-auto max-w-lg px-4 pb-28 pt-8">
      <AppHeader title="Insights" subtitle="Charts and budgets" onExport={() => exportExpenseCSV(expenses)} exportTitle="Export all expenses (CSV)" />
      <ExpenseView />
    </div>
  );
};
