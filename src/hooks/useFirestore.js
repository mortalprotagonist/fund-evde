import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import {
  collection, onSnapshot, addDoc, doc, query, where,
  deleteDoc, getDocs, writeBatch, increment,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { toast } from '../lib/toast';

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
  const [transactions, setTransactions] = useState([]);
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

  // Deletes a transaction and reverses its effect on the balance, atomically.
  const removeTransaction = async (tx) => {
    if (!currentUser) throw new Error('Not logged in');
    const batch = writeBatch(db);
    batch.delete(doc(db, 'transactions', tx.id));
    batch.update(doc(db, 'people', tx.personId), { totalBalance: increment(-signedAmount(tx.type, tx.amount)) });
    await batch.commit();
  };

  return { transactions, loading, recordTransaction, removeTransaction };
};
