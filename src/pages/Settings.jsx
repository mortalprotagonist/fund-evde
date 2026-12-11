import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { EmailAuthProvider, deleteUser, reauthenticateWithCredential, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { InstallButton } from '../components/InstallButton';
import { Switch } from '../components/Switch';
import { ManageList } from '../components/settings/ManageList';
import { LimitSheet } from '../components/shell/LimitSheet';
import { useBudgets, useCategories, useIncomeSources, useExpenses, useIncomes } from '../hooks/useExpenses';
import { formatInr } from '../lib/quickAdd';
import { categoryImpact } from '../lib/categoryBudgets';
import { useCategoryBudgets } from '../hooks/useCategoryBudgets';
import { exportExpenseCSV } from '../lib/exportCsv';
import { deleteAllUserData, clearLocalData } from '../lib/accountData';
import { toast } from '../lib/toast';

const Row = ({ children }) => <div className="flex min-h-12 items-center justify-between gap-3">{children}</div>;
const Card = ({ title, children }) => (
  <section aria-label={title} className="rounded-2xl border border-line bg-surface p-4">
    <h2 className="text-[15px] font-bold text-ink">{title}</h2>
    <div className="mt-1">{children}</div>
  </section>
);

export const Settings = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const { categories, loading: cLoading, addCategory, deleteCategory } = useCategories();
  const { incomeSources, loading: sLoading, addIncomeSource, deleteIncomeSource } = useIncomeSources();
  const { expenses } = useExpenses();
  const { incomes } = useIncomes();
  const { settings, saveSettings } = useOutletContext();
  const { budgets, setBudget, deleteBudget } = useBudgets();
  const { budgets: catBudgets, deleteBudget: deleteCatBudget } = useCategoryBudgets();
  const [limitOpen, setLimitOpen] = useState(false);
  const limit = budgets.find((b) => b.timeFrame === 'monthly')?.amount || 0;
  // Developer tools exist only when running locally (npm run dev). import.meta.env.DEV is false in a production
  // build, so the card and the demo code are removed from the live site completely.
  const devOn = import.meta.env.DEV;
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoArmed, setDemoArmed] = useState(false);

  const loadDemo = async () => {
    if (!demoArmed) { setDemoArmed(true); return; }
    setDemoArmed(false); setDemoBusy(true);
    try {
      const { seedDemoData } = await import('../lib/demoSeed');
      const { total } = await seedDemoData({ uid: currentUser.uid, categories, incomeSources });
      toast.success(`Loaded ${total} demo items`);
    } catch (e) { toast.error(`Could not load demo data (${e?.code || 'error'}).`); }
    setDemoBusy(false);
  };
  const clearDemo = async () => {
    setDemoBusy(true);
    try {
      const { removeDemoData } = await import('../lib/demoSeed');
      const n = await removeDemoData(currentUser.uid);
      toast.success(`Removed ${n} demo items`);
    } catch (e) { toast.error(`Could not remove demo data (${e?.code || 'error'}).`); }
    setDemoBusy(false);
  };
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  // Deleting a category also removes its monthly budget (a limit for a missing category means nothing).
  // Past entries are never touched.
  const removeCategory = async (id) => {
    const cat = categories.find((c) => c.id === id);
    const { budget } = categoryImpact(cat?.name, expenses, catBudgets);
    await deleteCategory(id);
    if (budget) await deleteCatBudget(budget.id);
  };
  const categoryNote = (c) => {
    const { count, total, budget } = categoryImpact(c.name, expenses, catBudgets);
    const entries = count === 0 ? 'It has no entries.' : `It has ${count} ${count === 1 ? 'entry' : 'entries'} (${formatInr(total)}). They stay in your history.`;
    return budget ? `${entries} Its ${formatInr(budget.amount)} monthly budget will be removed.` : entries;
  };

  const guard = (fn, msg) => async (...a) => {
    try { return await fn(...a); } catch { toast.error(msg); return undefined; }
  };

  const setPref = (patch) => {
    Promise.resolve(saveSettings(patch)).catch((e) => toast.error(`Could not save that (${e?.code || 'error'}). Try again.`));
  };

  const resetPassword = async () => {
    try {
      await sendPasswordResetEmail(auth, currentUser.email);
      toast.success(`Reset link sent to ${currentUser.email}`);
    } catch { toast.error('Could not send the email. Try again.'); }
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    try {
      // Check the password first so nothing is erased if it is wrong.
      await reauthenticateWithCredential(currentUser, EmailAuthProvider.credential(currentUser.email, password));
    } catch {
      toast.error('That password is not right.');
      setBusy(false);
      return;
    }
    try {
      await deleteAllUserData(currentUser.uid);
      await deleteUser(currentUser);
      clearLocalData();
      toast.success('Your account and data are deleted.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not finish deleting. Nothing else was changed. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 pb-32 pt-5 lg:max-w-3xl lg:px-8 lg:pb-12 lg:pt-8">
      <header className="flex items-center gap-2">
        <Link to="/" aria-label="Back to Home" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-app"><ChevronLeft size={22} /></Link>
        <h1 className="text-[22px] font-extrabold tracking-tight text-ink">Settings</h1>
      </header>

      <Card title="Account">
        <div className="truncate text-sm text-muted">{currentUser?.email}</div>
        <Row><span className="text-sm font-semibold text-ink">Dark mode</span><ThemeToggle /></Row>
        <Row>
          <span className="text-sm font-semibold text-ink">Export expenses (CSV)</span>
          <button type="button" onClick={() => exportExpenseCSV(expenses)} className="h-10 rounded-xl border border-line px-3 text-xs font-bold text-brand-ink">Download</button>
        </Row>
        <InstallButton className="flex min-h-12 w-full items-center gap-2 text-sm font-semibold text-brand-ink">Install the app on this device</InstallButton>
        {incomes.length > 0 && <p className="text-xs text-muted">{expenses.length} expenses and {incomes.length} money-in entries are saved.</p>}
      </Card>

      <Card title="Preferences">
        <Row>
          <span className="text-sm font-semibold text-ink">Monthly limit</span>
          <button type="button" onClick={() => setLimitOpen(true)} className="h-10 rounded-xl border border-line px-3 text-xs font-bold text-brand-ink">{limit > 0 ? formatInr(limit) : 'Not set'}</button>
        </Row>
        <Row>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">Lend and borrow (People tab)</span>
            <span className="block text-xs text-muted">Shows the People tab and the Lend / Owe option.</span>
          </span>
          <Switch checked={settings.lendBorrow} onChange={(v) => setPref({ lendBorrow: v })} label="Lend and borrow" />
        </Row>
        <Row>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">Hide amounts</span>
            <span className="block text-xs text-muted">Shows ₹••• instead of numbers, for when others can see your screen.</span>
          </span>
          <Switch checked={settings.hideAmounts} onChange={(v) => setPref({ hideAmounts: v })} label="Hide amounts" />
        </Row>
      </Card>

      <ManageList
        title="Categories"
        hint="Used when you log an expense. Deleting one keeps past entries, but removes its budget."
        items={categories} loading={cLoading} label="category"
        onAdd={guard(addCategory, 'Could not add it. Try again.')}
        onDelete={guard(removeCategory, 'Could not delete it. Try again.')}
        confirmNote={categoryNote}
      />
      <ManageList
        title="Money-in sources"
        hint="Used when you log money in. Deleting one does not change past entries."
        items={incomeSources} loading={sLoading} label="source"
        onAdd={guard(addIncomeSource, 'Could not add it. Try again.')}
        onDelete={guard(deleteIncomeSource, 'Could not delete it. Try again.')}
      />

      <Card title="Security">
        <Row>
          <span className="text-sm font-semibold text-ink">Change password</span>
          <button type="button" onClick={resetPassword} className="h-10 rounded-xl border border-line px-3 text-xs font-bold text-brand-ink">Email me a link</button>
        </Row>
        <Row>
          <span className="text-sm font-semibold text-ink">Log out</span>
          <button type="button" onClick={logout} className="h-10 rounded-xl border border-line px-3 text-xs font-bold text-ink">Log out</button>
        </Row>
      </Card>

      {devOn && (
        <Card title="Developer tools">
          <p className="text-xs text-muted">For testing. Fills this account with about two months of sample data, including odd cases. Everything it adds is marked, and Remove demo data deletes only those items. Use a test account, not your real one.</p>
          <div className="mt-3 flex flex-col gap-2">
            <button type="button" disabled={demoBusy} onClick={loadDemo} className={`h-11 w-full rounded-xl text-sm font-bold disabled:opacity-50 ${demoArmed ? 'bg-brand text-white dark:text-app' : 'border border-line text-brand-ink'}`}>
              {demoBusy ? 'Working…' : demoArmed ? 'Tap again to load demo data' : 'Load demo data'}
            </button>
            <button type="button" disabled={demoBusy} onClick={clearDemo} className="h-11 w-full rounded-xl border border-line text-sm font-bold text-money-out disabled:opacity-50">Remove demo data</button>
          </div>
        </Card>
      )}

      <Card title="Delete account">
        <p className="text-xs text-muted">Erases your sign-in and everything you saved: expenses, money in, people, limits and Trash. This cannot be undone. Export first if you want a copy.</p>
        {!deleting ? (
          <button type="button" onClick={() => setDeleting(true)} className="mt-3 h-11 w-full rounded-xl border border-line text-sm font-bold text-money-out">Delete my account</button>
        ) : (
          <form onSubmit={confirmDelete} className="mt-3 flex flex-col gap-2">
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password to confirm"
              aria-label="Password"
              className="h-11 rounded-xl border border-line bg-app px-3 text-sm text-ink outline-none focus:border-brand"
            />
            <button type="submit" disabled={!password || busy} className="h-11 rounded-xl bg-money-out text-sm font-bold text-white disabled:opacity-40">{busy ? 'Deleting…' : 'Delete everything'}</button>
            <button type="button" disabled={busy} onClick={() => { setDeleting(false); setPassword(''); }} className="h-10 text-sm font-bold text-muted">Cancel</button>
          </form>
        )}
      </Card>
      {limitOpen && (
        <LimitSheet
          current={limit}
          onSave={(v) => Promise.resolve(setBudget('monthly', v)).catch(() => toast.error('Could not save the limit. Try again.'))}
          onRemove={() => Promise.resolve(deleteBudget('monthly')).catch(() => toast.error('Could not remove the limit. Try again.'))}
          onClose={() => setLimitOpen(false)}
        />
      )}
    </div>
  );
};
