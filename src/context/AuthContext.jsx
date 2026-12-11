import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authPersistenceReady, isFirebaseConfigured } from '../lib/firebase';
import {
  fetchUserProfile,
  loginFirebase,
  logoutFirebase,
  registerCustomerFirebase,
  resetPasswordFirebase,
  updateUserProfileData,
  verifyAdminAccess,
} from '../services/authService';
import { useCart } from './CartContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { addToast } = useCart();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);

  // In-memory wishlist & addresses for demo mode (or synced with Firestore user doc when live)
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-demo-1',
      label: 'Home',
      fullName: 'Rohan Varghese',
      phone: '9845011223',
      houseBuilding: 'Palm Grove Residency',
      houseNumber: '42',
      streetLocality: '100 Feet Road, Indiranagar',
      postOffice: 'Indiranagar',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pincode: '560038',
      landmark: '',
      isDefault: true,
    },
  ]);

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
            setUser(firebaseUser);
            if (firebaseUser) {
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
              } catch {
                setIsAdmin(false);
              }
            } else {
              setProfile(null);
            }
            setAuthLoading(false);
          },
          (error) => {
            setUser(null);
            setProfile(null);
            setIsAdmin(false);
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

      // Demo session customer sign-in (in-memory only)
      const demoName = email.split('@')[0].replace(/[._-]/g, ' ');
      const capitalizedName = demoName
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ');

      const demoUser = {
        uid: 'demo-user-1',
        email: email.trim(),
        displayName: capitalizedName || 'TALLOW Guest',
      };
      setUser(demoUser);
      setProfile({
        name: demoUser.displayName,
        email: demoUser.email,
        phone: '+91 98450 11223',
      });
      addToast(`Signed in as ${demoUser.displayName} (Demo Session)`);
      return demoUser;
    },
    [addToast]
  );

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

      const demoUser = {
        uid: `demo-${Date.now()}`,
        email: email.trim(),
        displayName: name.trim(),
      };
      setUser(demoUser);
      setProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || '',
      });
      addToast('Account registered for demo session!');
      return demoUser;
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
      authLoading,
      isFirebaseConfigured,
      wishlist,
      addresses,
      loginCustomer,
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
      authLoading,
      wishlist,
      addresses,
      loginCustomer,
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
