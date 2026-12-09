import { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase/config';
import {
  collection, onSnapshot, addDoc, doc, query, where,
  deleteDoc, getDocs, writeBatch, increment, deleteField,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { toast } from '../lib/toast';
import { isTrashed, isExpired } from '../lib/trash';

// Effect of a debt transaction on a person's balance:
// "lend" = they owe you more (+), "owe" = you owe them more (-).
const signedAmount = (type, amount) => (type === 'lend' ? amount : -amount);

// Firestore allows 500 writes per batch; stay well under it.
const BATCH_LIMIT = 400;

export const usePeople = () => {
  const { currentUser } = useAuth();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'people'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setPeople(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error('people listener failed', err);
        toast.error('Could not load people. Check your connection.');
        setLoading(false);
      }
    );
    return () => unsub();
  }, [currentUser]);

  const addPerson = async (personData) => {
    if (!currentUser) throw new Error('Not logged in');
    const docRef = await addDoc(collection(db, 'people'), {
      ...personData,
      totalBalance: 0,
      userId: currentUser.uid,
    });
    return docRef.id;
  };

  // Deletes the person's transactions first (in batches), then the person.
  // If something fails midway the person still exists, so the user can retry
  // and no orphaned transactions are left behind.
  const deletePerson = async (id) => {
    if (!currentUser) throw new Error('Not logged in');
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', currentUser.uid),
      where('personId', '==', id)
    );
    const snap = await getDocs(q);
    const refs = snap.docs.map(d => d.ref);
    for (let i = 0; i < refs.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      refs.slice(i, i + BATCH_LIMIT).forEach(r => batch.delete(r));
      await batch.commit();
    }
    await deleteDoc(doc(db, 'people', id));
  };

  return { people, loading, addPerson, deletePerson };
};

export const useTransactions = (personId) => {
  const { currentUser } = useAuth();
  const [all, setTransactions] = useState([]);
  const transactions = useMemo(() => all.filter((t) => !isTrashed(t)), [all]);
  const trashed = useMemo(() => all.filter(isTrashed), [all]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    let qRef = collection(db, 'transactions');
    if (personId) {
      // No orderBy on purpose (avoids composite indexes); sorted on the client below.
      qRef = query(qRef, where('userId', '==', currentUser.uid), where('personId', '==', personId));
    } else {
      qRef = query(qRef, where('userId', '==', currentUser.uid));
    }
    const unsub = onSnapshot(
      qRef,
      (snap) => {
        const docsData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        docsData.sort((a, b) => new Date(b.date) - new Date(a.date));
        setTransactions(docsData);
        // Entries that sat in Trash for 30 days go for good. Their balance effect was already reversed.
        docsData.filter((t) => isExpired(t.deletedAt)).forEach((t) => {
          Promise.resolve(deleteDoc(doc(db, 'transactions', t.id))).catch(() => {});
        });
        setLoading(false);
      },
      (err) => {
        console.error('transactions listener failed', err);
        toast.error('Could not load transactions. Check your connection.');
        setLoading(false);
      }
    );
    return () => unsub();
  }, [personId, currentUser]);

  // Writes the transaction AND updates the person's balance in one atomic batch,
  // using increment() so two devices (or a double tap) cannot corrupt the balance.
  const recordTransaction = async ({ personId: pid, type, amount, note, date, isSettlement }) => {
    if (!currentUser) throw new Error('Not logged in');
    const batch = writeBatch(db);
    const txRef = doc(collection(db, 'transactions'));
    batch.set(txRef, {
      personId: pid,
      type,
      amount,
      note: note || '',
      date: date || new Date().toISOString(),
      ...(isSettlement ? { isSettlement: true } : {}),
      userId: currentUser.uid,
    });
    batch.update(doc(db, 'people', pid), { totalBalance: increment(signedAmount(type, amount)) });
    await batch.commit();
    return txRef.id;
  };

  // Moves a transaction to Trash and reverses its effect on the balance, atomically.
  const removeTransaction = async (tx) => {
    if (!currentUser) throw new Error('Not logged in');
    const batch = writeBatch(db);
    batch.update(doc(db, 'transactions', tx.id), { deletedAt: new Date().toISOString() });
    batch.update(doc(db, 'people', tx.personId), { totalBalance: increment(-signedAmount(tx.type, tx.amount)) });
    await batch.commit();
  };

  // Brings a trashed transaction back and applies its effect to the balance again, atomically.
  const restoreTransaction = async (tx) => {
    if (!currentUser) throw new Error('Not logged in');
    const batch = writeBatch(db);
    batch.update(doc(db, 'transactions', tx.id), { deletedAt: deleteField() });
    batch.update(doc(db, 'people', tx.personId), { totalBalance: increment(signedAmount(tx.type, tx.amount)) });
    await batch.commit();
  };

  // Deletes a trashed transaction for good. The balance was already adjusted when it went to Trash.
  const purgeTransaction = async (tx) => {
    if (!currentUser) throw new Error('Not logged in');
    await deleteDoc(doc(db, 'transactions', tx.id));
  };

  return { transactions, trashed, loading, recordTransaction, removeTransaction, restoreTransaction, purgeTransaction };
};
