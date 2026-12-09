import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { slugify } from '../utils/formatters';

const COLLECTION = 'products';

export function subscribeToPublishedProducts(callback, onError) {
  if (!isFirebaseConfigured || !db) return () => {};
  const q = query(
    collection(db, COLLECTION),
    where('published', '==', true),
    orderBy('createdAt', 'desc')
  );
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

export function subscribeToAllProducts(callback, onError) {
  if (!isFirebaseConfigured || !db) return () => {};
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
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

export async function createProductInFirestore(productData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const payload = {
    ...productData,
    slug: productData.slug || slugify(productData.name),
    rating: productData.rating ?? 4.8,
    reviewCount: productData.reviewCount ?? 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTION), payload);
  return docRef.id;
}

export async function updateProductInFirestore(productId, updates) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const docRef = doc(db, COLLECTION, productId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProductInFirestore(productId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  await deleteDoc(doc(db, COLLECTION, productId));
}
