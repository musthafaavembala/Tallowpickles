import { doc, getDoc, setDoc, onSnapshot, collection, query, orderBy } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

export function subscribeToSettings(callback, onError) {
  if (!isFirebaseConfigured || !db) return () => {};
  return onSnapshot(
    doc(db, 'settings', 'store'),
    (snap) => {
      if (snap.exists()) {
        callback(snap.data());
      }
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function saveSettingsInFirestore(settings) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(doc(db, 'settings', 'store'), settings, { merge: true });
}

export async function fetchStoreSettings() {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'settings', 'store'));
  return snap.exists() ? snap.data() : null;
}

export function subscribeToCustomers(callback, onError) {
  if (!isFirebaseConfigured || !db) return () => {};
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
