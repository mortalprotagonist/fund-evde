import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { toast } from '../lib/toast';
import { localDateStr } from '../lib/quickAdd';
import { dueOccurrences, nextOccurrence } from '../lib/recurring';

// One warning per session is enough: three screens listen to the same collection.
let warned = false;

// Recurring bills. Document: { userId, name, amount, categoryId, categoryName, colorHex,
// frequency: 'weekly'|'monthly'|'yearly', nextDate: 'YYYY-MM-DD', anchorDay, autoAdd }.
export const useRecurring = () => {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ rules: [], loading: true });

  useEffect(() => {
    if (!currentUser) return undefined;
    const q = query(collection(db, 'recurring'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => setState({ rules: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false }),
      (err) => {
        console.error('recurring listener failed', err);
        if (!warned) {
          warned = true;
          toast.error(`Could not load your bills (${err?.code || 'error'}). If this says permission-denied, publish the latest firestore.rules in the Firebase console.`, 9000);
        }
        setState((s) => ({ ...s, loading: false }));
      },
    );
    return () => unsub();
  }, [currentUser]);

  const addRule = (data) => addDoc(collection(db, 'recurring'), {
    ...data,
    anchorDay: Number(data.nextDate.slice(8, 10)),
    userId: currentUser.uid,
  });

  const updateRule = (id, data) => updateDoc(doc(db, 'recurring', id), {
    ...data,
    ...(data.nextDate ? { anchorDay: Number(data.nextDate.slice(8, 10)) } : {}),
  });

  const deleteRule = (id) => deleteDoc(doc(db, 'recurring', id));

  // The bill was paid: move it to its next due date.
  // A one-time bill is simply removed once paid.
  const advance = (rule) => (rule.frequency === 'once' ? deleteDoc(doc(db, 'recurring', rule.id)) : updateDoc(doc(db, 'recurring', rule.id), {
    nextDate: nextOccurrence(rule.nextDate, rule.frequency, rule.anchorDay),
  }));

  // Bills set to "add automatically" that have come due become real expenses, once.
  // Each expense gets a fixed id (rule + date), so opening the app on two devices never doubles one up.
  // `knownIds` are the ids of existing expenses, Trash included, which are never overwritten.
  const runDue = (knownIds) => {
    const today = localDateStr();
    const batch = writeBatch(db);
    let count = 0;
    state.rules.filter((r) => r.autoAdd && r.frequency !== 'once' && r.nextDate <= today).forEach((r) => {
      const { dates, next } = dueOccurrences(r, today);
      dates.forEach((date) => {
        const id = `rec_${r.id}_${date}`;
        if (knownIds.has(id)) return;
        batch.set(doc(db, 'expenses', id), {
          amount: r.amount,
          note: r.name,
          categoryId: r.categoryId,
          categoryName: r.categoryName,
          colorHex: r.colorHex,
          paymentMethod: 'In Hand',
          date: new Date(`${date}T12:00:00`).toISOString(),
          recurringId: r.id,
          ...(r.demo ? { demo: true } : {}),
          userId: currentUser.uid,
        });
        count += 1;
      });
      batch.update(doc(db, 'recurring', r.id), { nextDate: next });
    });
    if (state.rules.every((r) => !(r.autoAdd && r.frequency !== 'once' && r.nextDate <= today))) return;
    Promise.resolve(batch.commit())
      .then(() => { if (count > 0) toast.info(`Added ${count} ${count === 1 ? 'bill' : 'bills'} that came due`); })
      .catch(() => { /* retried the next time the app opens */ });
  };

  return { rules: state.rules, loading: state.loading, addRule, updateRule, deleteRule, advance, runDue };
};
