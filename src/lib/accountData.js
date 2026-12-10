import { collection, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';

export const USER_COLLECTIONS = ['expenses', 'incomes', 'budgets', 'categories', 'incomeSources', 'people', 'transactions', 'settings', 'recurring', 'categoryBudgets'];

// Deletes every document the person owns (all collections, in batches of 400). Used by "Delete account".
// Must run BEFORE the sign-in itself is deleted, because the rules need the person to be signed in.
export const deleteAllUserData = async (uid) => {
  for (const name of USER_COLLECTIONS) {
    const snap = await getDocs(query(collection(db, name), where('userId', '==', uid)));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
};

// Also clears what this browser keeps locally (theme and the offline demo data).
export const clearLocalData = () => {
  try { localStorage.clear(); } catch { /* private mode: ignore */ }
};
