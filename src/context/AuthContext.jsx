import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authPersistenceReady, isFirebaseConfigured } from '../lib/firebase';
import {
  fetchUserProfile,
  loginFirebase,
  loginWithGoogleFirebase,
  logoutFirebase,
  registerCustomerFirebase,
  resetPasswordFirebase,
  updateUserProfileData,
  verifyAdminAccess,
} from '../services/authService';
import { useCart } from './CartContext';

const AuthContext = createContext(null);
const INVALID_SESSION_ERROR_CODES = new Set([
  'auth/invalid-user-token',
  'auth/user-disabled',
  'auth/user-not-found',
  'auth/user-token-expired',
]);

export function AuthProvider({ children }) {
  const { addToast } = useCart();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isGoogleUser, setIsGoogleUser] = useState(false);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);

  // Wishlist and addresses stay in memory unless a Firebase account is signed in.
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    let unsubscribe = () => {};

    const restoreAuthState = async () => {
      try {
        await authPersistenceReady;
        if (!active) return;

        unsubscribe = onAuthStateChanged(
          auth,
          async (firebaseUser) => {
            setAuthLoading(true);
            setIsAdmin(false);
            setIsGoogleUser(false);
            setUser(firebaseUser);
            setProfile(null);
            setWishlist([]);
            setAddresses([]);
            if (firebaseUser) {
              let tokenResult;
              try {
                tokenResult = await firebaseUser.getIdTokenResult();
              } catch (error) {
                if (INVALID_SESSION_ERROR_CODES.has(error.code)) {
                  try {
                    await logoutFirebase();
                  } catch (signOutError) {
                    addToast(
                      signOutError.message || 'Could not clear the expired sign-in session.',
                      'error'
                    );
                  }
                  setUser(null);
                  setProfile(null);
                  setWishlist([]);
                  setAddresses([]);
                  setAuthLoading(false);
                  addToast('Your sign-in session is no longer valid. Please sign in again.', 'info');
                  return;
                }

                setProfile({
                  name: firebaseUser.displayName || 'Customer',
                  email: firebaseUser.email,
                  phone: '',
                });
                setIsGoogleUser(
                  firebaseUser.providerData.some(
                    (provider) => provider.providerId === 'google.com'
                  )
                );
                setAuthLoading(false);
                addToast(
                  'Your saved sign-in could not be verified. Check your connection and try again.',
                  'error'
                );
                return;
              }

              setIsGoogleUser(
                tokenResult?.claims?.firebase?.sign_in_provider === 'google.com'
              );
              try {
                const [userDoc, adminStatus] = await Promise.all([
                  fetchUserProfile(firebaseUser.uid),
                  verifyAdminAccess(firebaseUser),
                ]);
                setProfile(
                  userDoc || {
                    name: firebaseUser.displayName || 'Customer',
                    email: firebaseUser.email,
                    phone: '',
                  }
                );
                setWishlist(userDoc?.wishlist || []);
                setAddresses(userDoc?.addresses || []);
                setIsAdmin(adminStatus);
              } catch (error) {
                setIsAdmin(false);
                setProfile({
                  name: firebaseUser.displayName || 'Customer',
                  email: firebaseUser.email,
                  phone: '',
                });
                setWishlist([]);
                setAddresses([]);
                addToast(
                  error.message || 'Could not restore your customer profile.',
                  'error'
                );
              }
            } else {
              setProfile(null);
              setWishlist([]);
              setAddresses([]);
            }
            setAuthLoading(false);
          },
          (error) => {
            setUser(null);
            setProfile(null);
            setIsAdmin(false);
            setIsGoogleUser(false);
            setWishlist([]);
            setAddresses([]);
            setAuthLoading(false);
            addToast(error.message || 'Could not restore your sign-in session.', 'error');
          }
        );
      } catch (error) {
        if (!active) return;
        setAuthLoading(false);
        addToast(error.message || 'Could not initialize persistent sign-in.', 'error');
      }
    };

    restoreAuthState();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [addToast]);

  const loginCustomer = useCallback(
    async ({ email, password }) => {
      if (!email?.trim() || !password) {
        throw new Error('Please enter both email and password.');
      }

      if (isFirebaseConfigured) {
        const fbUser = await loginFirebase(email.trim(), password);
        addToast('Welcome back to TALLOW!');
        return fbUser;
      }

      throw new Error(
        'Customer sign-in is unavailable without Firebase configuration. You can checkout without an account.'
      );
    },
    [addToast]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) {
      throw new Error('Google sign-in is unavailable because Firebase is not configured.');
    }
    const fbUser = await loginWithGoogleFirebase();
    addToast('Signed in with Google.');
    return fbUser;
  }, [addToast]);

  const registerCustomer = useCallback(
    async ({ name, email, password, phone }) => {
      if (!name?.trim() || !email?.trim() || !password) {
        throw new Error('All required fields must be filled.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      if (isFirebaseConfigured) {
        const created = await registerCustomerFirebase({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone?.trim() || '',
        });
        addToast('Account created! Welcome to TALLOW.');
        return created;
      }

      throw new Error(
        'Customer registration is unavailable without Firebase configuration. You can checkout without an account.'
      );
    },
    [addToast]
  );

  const sendPasswordReset = useCallback(
    async (email) => {
      if (!email?.trim()) {
        throw new Error('Please enter your email address.');
      }
      if (isFirebaseConfigured) {
        await resetPasswordFirebase(email.trim());
        addToast('Password reset link sent to your email.');
      } else {
        addToast('Password reset requires Firebase Auth configuration.', 'info');
      }
    },
    [addToast]
  );

  const loginAdmin = useCallback(
    async ({ email, password }) => {
      if (!isFirebaseConfigured) {
        throw new Error(
          'Firebase Authentication is not configured. Connect Firebase in .env to access the admin panel.'
        );
      }
      const fbUser = await loginFirebase(email.trim(), password);
      const allowed = await verifyAdminAccess(fbUser);
      if (!allowed) {
        await logoutFirebase();
        setIsAdmin(false);
        throw new Error(
          'Access Denied: Only tallowpickles@gmail.com is authorized to operate the admin panel.'
        );
      }
      setIsAdmin(true);
      addToast('Admin authenticated successfully.');
      return fbUser;
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    if (isFirebaseConfigured) {
      await logoutFirebase();
    }
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setIsGoogleUser(false);
    addToast('Signed out successfully', 'info');
  }, [addToast]);

  const toggleWishlist = useCallback(
    async (productId) => {
      const exists = wishlist.includes(productId);
      const nextWishlist = exists
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId];

      setWishlist(nextWishlist);
      addToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', exists ? 'info' : 'success');

      if (isFirebaseConfigured && user?.uid) {
        try {
          await updateUserProfileData(user.uid, { wishlist: nextWishlist });
        } catch {
          // Ignore silent sync error
        }
      }
    },
    [wishlist, user, addToast]
  );

  const saveAddress = useCallback(
    async (addressObj) => {
      const id = addressObj.id || `addr-${Date.now()}`;
      const normalized = { ...addressObj, id };
      let nextAddresses;

      if (normalized.isDefault) {
        nextAddresses = addresses.map((a) => ({ ...a, isDefault: false }));
      } else {
        nextAddresses = [...addresses];
      }

      const exists = nextAddresses.some((a) => a.id === id);
      nextAddresses = exists
        ? nextAddresses.map((a) => (a.id === id ? normalized : a))
        : [...nextAddresses, normalized];

      if (!nextAddresses.some((a) => a.isDefault) && nextAddresses.length > 0) {
        nextAddresses = nextAddresses.map((address, index) => ({
          ...address,
          isDefault: index === 0,
        }));
      }

      if (isFirebaseConfigured && user?.uid) {
        await updateUserProfileData(user.uid, { addresses: nextAddresses });
      }
      setAddresses(nextAddresses);
      addToast('Shipping address saved');
      return normalized;
    },
    [addresses, user, addToast]
  );

  const deleteAddress = useCallback(
    async (addressId) => {
      const nextAddresses = addresses.filter((a) => a.id !== addressId);
      if (isFirebaseConfigured && user?.uid) {
        await updateUserProfileData(user.uid, { addresses: nextAddresses });
      }
      setAddresses(nextAddresses);
      addToast('Address removed', 'info');
    },
    [addresses, user, addToast]
  );

  const value = useMemo(
    () => ({
      user,
      profile,
      isAdmin,
      isGoogleUser,
      authLoading,
      isFirebaseConfigured,
      wishlist,
      addresses,
      loginCustomer,
      signInWithGoogle,
      registerCustomer,
      sendPasswordReset,
      loginAdmin,
      logout,
      toggleWishlist,
      saveAddress,
      deleteAddress,
    }),
    [
      user,
      profile,
      isAdmin,
      isGoogleUser,
      authLoading,
      wishlist,
      addresses,
      loginCustomer,
      signInWithGoogle,
      registerCustomer,
      sendPasswordReset,
      loginAdmin,
      logout,
      toggleWishlist,
      saveAddress,
      deleteAddress,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
