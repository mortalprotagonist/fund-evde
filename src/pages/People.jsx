import React from 'react';
import { Loader2 } from 'lucide-react';
import { AppHeader } from '../components/shell/AppHeader';
import { StatCard } from '../components/StatCard';
import { PersonRow } from '../components/PersonRow';
import { usePeople, useTransactions } from '../hooks/useFirestore';
import { exportDebtCSV } from '../lib/exportCsv';

export const People = () => {
  const { people, loading } = usePeople();
  const { transactions } = useTransactions();

  const netBalance = people.reduce((acc, p) => acc + p.totalBalance, 0);
  const totalLent = people.filter((p) => p.totalBalance > 0).reduce((acc, p) => acc + p.totalBalance, 0);
  const totalOwed = Math.abs(people.filter((p) => p.totalBalance < 0).reduce((acc, p) => acc + p.totalBalance, 0));

  return (
    <div className="relative mx-auto max-w-lg px-4 pb-28 pt-8">
      <AppHeader title="People" subtitle="Money you lent or borrowed" onExport={() => exportDebtCSV(transactions, people)} exportTitle="Export debt transactions (CSV)" />
      <StatCard balance={netBalance} totalLent={totalLent} totalOwed={totalOwed} />
      <h2 className="mb-4 mt-8 text-lg font-bold text-gray-800 dark:text-zinc-100">People</h2>
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
          <p className="mt-3 text-sm font-medium text-gray-500 dark:text-zinc-500 animate-pulse">Loading records...</p>
        </div>
      ) : people.length === 0 ? (
        <div className="mt-8 text-center text-gray-500 dark:text-zinc-500">
          <p>No one yet.</p>
          <p className="text-sm">Tap + and choose Lend or borrow.</p>
        </div>
      ) : (
        people.map((person) => <PersonRow key={person.id} person={person} />)
      )}
    </div>
  );
};
