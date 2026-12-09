import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { validateOrderTrackingDetails } from '../utils/orderTracking';

const COLLECTION = 'orders';

export function generateOrderId() {
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `TLW-${rand}`;
}

export function subscribeToAllOrders(callback, onError) {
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

export function subscribeToUserOrders(userId, callback, onError) {
  if (!isFirebaseConfigured || !db || !userId) return () => {};
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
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

export async function createOrderInFirestore(orderData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const orderId = orderData.id || generateOrderId();
  const payload = {
    ...orderData,
    id: orderId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, COLLECTION, orderId), payload);
  return orderId;
}

export async function updateOrderStatusInFirestore(orderId, orderStatus, courierNote) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const updates = {
    orderStatus,
    updatedAt: serverTimestamp(),
  };
  if (courierNote !== undefined) {
    updates.courierNote = courierNote;
  }
  await updateDoc(doc(db, COLLECTION, orderId), updates);
}

export async function updateOrderTrackingInFirestore(orderId, trackingDetails) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const validationError = validateOrderTrackingDetails(trackingDetails);
  if (validationError) {
    throw new Error(validationError);
  }
  await updateDoc(doc(db, COLLECTION, orderId), {
    courierCompany: trackingDetails.courierCompany,
    trackingNumber: trackingDetails.trackingNumber.trim(),
    shipmentDate: trackingDetails.shipmentDate,
    courierNote: trackingDetails.courierNote.trim(),
    orderStatus: trackingDetails.orderStatus,
    updatedAt: serverTimestamp(),
  });
}
