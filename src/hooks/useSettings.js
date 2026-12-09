import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

// One document per person in `settings` (document id = uid). No document yet = nothing chosen.
// People (lend/borrow) stays on by default so existing users keep what they had.
const DEFAULTS = { lendBorrow: true, hideAmounts: false };

export const useSettings = () => {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ data: null, loading: true });

  useEffect(() => {
    if (!currentUser) return undefined;
    const q = query(collection(db, 'settings'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => setState({ data: snap.docs[0] ? snap.docs[0].data() : null, loading: false }),
      () => setState({ data: null, loading: false }),
    );
    return () => unsub();
  }, [currentUser]);

  // Merge so changing one option never erases another. Not awaited by callers that must work offline.
  const saveSettings = (patch) => setDoc(
    doc(db, 'settings', currentUser.uid),
    { ...patch, userId: currentUser.uid },
    { merge: true },
  ).catch((err) => {
    console.error('Saving settings failed', err);
    throw err;
  });

  return {
    settings: { ...DEFAULTS, ...(state.data || {}) },
    exists: state.data !== null,
    loading: state.loading,
    saveSettings,
  };
};
