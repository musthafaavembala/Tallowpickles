import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { REVIEW_PRODUCTS, REVIEW_STATUSES } from '../utils/customerReviews';

const REVIEWS_COLLECTION = 'reviews';

function requireFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Customer reviews are unavailable because Firebase is not configured.');
  }
}

function mapSnapshot(snapshot) {
  return snapshot.docs.map((review) => ({ id: review.id, ...review.data() }));
}

export function subscribeApprovedReviews(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    onError(new Error('Customer reviews are unavailable because Firebase is not configured.'));
    return () => {};
  }

  const approvedReviews = query(
    collection(db, REVIEWS_COLLECTION),
    where('status', '==', 'approved')
  );

  return onSnapshot(
    approvedReviews,
    (snapshot) => onData(mapSnapshot(snapshot)),
    onError
  );
}

export function subscribeAllReviews(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    onError(new Error('Review management requires Firebase configuration.'));
    return () => {};
  }

  return onSnapshot(
    collection(db, REVIEWS_COLLECTION),
    (snapshot) => onData(mapSnapshot(snapshot)),
    onError
  );
}

export async function createCustomerReview({ user, productName, rating, feedback }) {
  requireFirestore();
  if (!auth?.currentUser || auth.currentUser.uid !== user?.uid) {
    throw new Error('Sign in with your Google account before submitting a review.');
  }

  const tokenResult = await user.getIdTokenResult();
  if (tokenResult.claims.firebase?.sign_in_provider !== 'google.com') {
    throw new Error('Customer reviews can only be submitted with Google sign-in.');
  }
  if (!REVIEW_PRODUCTS.includes(productName)) {
    throw new Error('Select one of the TALLOW pickle products.');
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('Choose a rating from 1 to 5 stars.');
  }

  const originalFeedback = String(feedback || '').trim();
  if (!originalFeedback || originalFeedback.length > 1500) {
    throw new Error('Write feedback between 1 and 1500 characters.');
  }
  const customerName = String(tokenResult.claims.name || '');
  if (!customerName.trim()) {
    throw new Error('Your Google profile name is unavailable. Update it and try again.');
  }
  const customerPhotoUrl = String(tokenResult.claims.picture || '');

  return addDoc(collection(db, REVIEWS_COLLECTION), {
    customerName,
    customerPhotoUrl,
    productName,
    rating,
    feedback: originalFeedback,
    status: 'pending',
    verifiedPurchase: false,
    createdAt: serverTimestamp(),
  });
}

export async function updateReviewModeration(reviewId, { status, verifiedPurchase }) {
  requireFirestore();
  if (!REVIEW_STATUSES.includes(status) || typeof verifiedPurchase !== 'boolean') {
    throw new Error('Invalid review moderation details.');
  }
  if (!auth?.currentUser) {
    throw new Error('Sign in as an authorized admin to moderate reviews.');
  }

  await updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
    status,
    verifiedPurchase,
    moderatedAt: serverTimestamp(),
    moderatedBy: auth.currentUser.uid,
  });
}

export async function deleteReview(reviewId) {
  requireFirestore();
  if (!auth?.currentUser) {
    throw new Error('Sign in as an authorized admin to delete reviews.');
  }
  await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
}
