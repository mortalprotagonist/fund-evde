import { toast } from './toast';

const download = (filename, csv) => {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const esc = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;

// Debt (lend/borrow) transactions
export const exportDebtCSV = (transactions, people) => {
  if (!transactions || !transactions.length) return toast.info('No debt transactions to export yet');
  const headers = ['Date', 'Type', 'Amount', 'Person', 'Note'];
  const rows = transactions.map((tx) => {
    const person = people.find((p) => p.id === tx.personId);
    return [fmtDate(tx.date), tx.type, tx.amount, esc(person ? person.name : 'Unknown'), esc(tx.note)].join(',');
  });
  download('fund_evde_debt_transactions.csv', [headers.join(','), ...rows].join('\n'));
};

// All expenses, one block per year
export const exportExpenseCSV = (expenses) => {
  if (!expenses || !expenses.length) return toast.info('No expenses to export yet');
  const byYear = {};
  [...expenses]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((exp) => {
      const year = new Date(exp.date).getFullYear();
      (byYear[year] ||= []).push(exp);
    });
  const lines = [];
  Object.keys(byYear)
    .sort((a, b) => Number(a) - Number(b))
    .forEach((year, idx) => {
      if (idx > 0) lines.push('');
      lines.push(`=== ${year} ===`);
      lines.push('Date,Category,Amount,Note');
      byYear[year].forEach((exp) => {
        lines.push(`${fmtDate(exp.date)},${esc(exp.categoryName || 'Unknown')},${exp.amount},${esc(exp.note)}`);
      });
    });
  download('fund_evde_expenses_all.csv', lines.join('\n'));
};
