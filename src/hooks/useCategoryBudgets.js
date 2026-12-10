import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { toast } from '../lib/toast';
import { nameKey } from '../lib/categoryBudgets';

let warned = false; // several screens listen to the same collection; one warning is enough

// Monthly limit per category. Document: { userId, categoryName, categoryId, colorHex, amount }.
export const useCategoryBudgets = () => {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ budgets: [], loading: true });

  useEffect(() => {
    if (!currentUser) return undefined;
    const q = query(collection(db, 'categoryBudgets'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => setState({ budgets: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false }),
      (err) => {
        console.error('category budgets listener failed', err);
        if (!warned) {
          warned = true;
          toast.error(`Could not load category budgets (${err?.code || 'error'}). If this says permission-denied, publish the latest firestore.rules.`, 9000);
        }
        setState((s) => ({ ...s, loading: false }));
      },
    );
    return () => unsub();
  }, [currentUser]);

  // One budget per category name: setting it again changes the amount.
  const setBudget = (category, amount) => {
    const existing = state.budgets.find((b) => nameKey(b.categoryName) === nameKey(category.name));
    if (existing) return updateDoc(doc(db, 'categoryBudgets', existing.id), { amount: Number(amount) });
    return addDoc(collection(db, 'categoryBudgets'), {
      userId: currentUser.uid,
      categoryName: category.name,
      categoryId: category.id,
      colorHex: category.colorHex,
      amount: Number(amount),
    });
  };

  const deleteBudget = (id) => deleteDoc(doc(db, 'categoryBudgets', id));

  return { budgets: state.budgets, loading: state.loading, setBudget, deleteBudget };
};
