import {
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { slugify } from '../utils/formatters';

const COLLECTION = 'categories';

export function subscribeToCategories(callback, onError) {
  if (!isFirebaseConfigured || !db) return () => {};
  const q = query(collection(db, COLLECTION), orderBy('sortOrder', 'asc'));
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

export async function createCategoryInFirestore(data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const payload = {
    ...data,
    slug: data.slug || slugify(data.name),
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTION), payload);
  return docRef.id;
}

export async function updateCategoryInFirestore(categoryId, updates) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(doc(db, COLLECTION, categoryId), updates, { merge: true });
}

export async function deleteCategoryInFirestore(categoryId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  await deleteDoc(doc(db, COLLECTION, categoryId));
}
