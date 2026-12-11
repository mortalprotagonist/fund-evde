import { collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { DEMO_COLLECTIONS, buildDemoData } from './demoData';

const CHUNK = 400; // a batch allows 500 writes

// Writes the demo data into the signed-in account. Fixed ids, so loading twice replaces rather than doubles.
export const seedDemoData = async ({ uid, categories, incomeSources }) => {
  // Categories that already have a real (non-demo) budget are left alone, so Plan never shows two budgets for one category.
  const existing = await getDocs(query(collection(db, 'categoryBudgets'), where('userId', '==', uid)));
  const budgetNames = existing.docs.filter((d) => !d.data().demo).map((d) => d.data().categoryName).filter(Boolean);
  const { docs, counts, total } = buildDemoData({ uid, categories, incomeSources, budgetNames });
  for (let i = 0; i < docs.length; i += CHUNK) {
    const batch = writeBatch(db);
    docs.slice(i, i + CHUNK).forEach(({ col, id, data }) => batch.set(doc(db, col, id), data));
    await batch.commit();
  }
  return { counts, total };
};

// Removes only documents marked `demo: true` (also the entries bills added automatically from demo bills).
export const removeDemoData = async (uid) => {
  let removed = 0;
  for (const name of DEMO_COLLECTIONS) {
    const snap = await getDocs(query(collection(db, name), where('userId', '==', uid), where('demo', '==', true)));
    for (let i = 0; i < snap.docs.length; i += CHUNK) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + CHUNK).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    removed += snap.docs.length;
  }
  return removed;
};
