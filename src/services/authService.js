import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, authPersistenceReady, db, isFirebaseConfigured } from '../lib/firebase';

export async function registerCustomerFirebase({ name, email, password, phone }) {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('Firebase is not configured.');
  }
  await authPersistenceReady;
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  const profile = {
    name,
    email,
    phone: phone || '',
    addresses: [],
    wishlist: [],
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', cred.user.uid), profile);
  return { uid: cred.user.uid, ...profile };
}

export async function loginFirebase(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  await authPersistenceReady;
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function loginWithGoogleFirebase() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Google sign-in is unavailable because Firebase is not configured.');
  }
  await authPersistenceReady;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function logoutFirebase() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export async function resetPasswordFirebase(email) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured.');
  }
  await sendPasswordResetEmail(auth, email);
}

export async function fetchUserProfile(uid) {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateUserProfileData(uid, data) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await setDoc(doc(db, 'users', uid), data, { merge: true });
}

export async function verifyAdminAccess(user) {
  if (
    !isFirebaseConfigured ||
    !db ||
    !user ||
    user.email?.trim().toLowerCase() !== 'tallowpickles@gmail.com'
  ) {
    return false;
  }
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult?.claims?.admin === true) return true;
    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}
