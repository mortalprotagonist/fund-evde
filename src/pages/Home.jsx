import React from 'react';
import { AppHeader } from '../components/shell/AppHeader';
import { ExpenseView } from '../components/ExpenseTracker/ExpenseView';
import { useExpenses } from '../hooks/useExpenses';
import { exportExpenseCSV } from '../lib/exportCsv';

// Step 1: Home still shows the existing expense view. Step 3 replaces it with the new Home.
export const Home = () => {
  const { expenses } = useExpenses();
  return (
    <div className="relative mx-auto max-w-lg px-4 pb-28 pt-8">
      <AppHeader onExport={() => exportExpenseCSV(expenses)} exportTitle="Export all expenses (CSV)" />
      <ExpenseView />
    </div>
  );
};
