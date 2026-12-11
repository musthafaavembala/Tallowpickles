import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  MapPin,
  Heart,
  Package,
  Plus,
  Trash2,
  CheckCircle2,
  LogOut,
  Edit3,
  LoaderCircle,
  MessageSquareText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import PageHeader from '../../components/common/PageHeader';
import ProductCard from '../../components/common/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import {
  formatDeliveryAddressLines,
  INDIAN_STATES,
  normalizeDeliveryAddress,
  validateDeliveryAddress,
} from '../../utils/addresses';
import { getGoogleSignInErrorMessage } from '../../utils/authErrors';

const createEmptyAddressForm = () => ({
  label: 'Home',
  fullName: '',
  phone: '',
  houseBuilding: '',
  houseNumber: '',
  streetLocality: '',
  postOffice: '',
  district: '',
  state: '',
  pincode: '',
  landmark: '',
  isDefault: false,
});

export default function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';
  const [tab, setTab] = useState(initialTab);

  const {
    user,
    profile,
    wishlist,
    addresses,
    saveAddress,
    deleteAddress,
    logout,
    signInWithGoogle,
    authLoading,
    isGoogleUser,
    isFirebaseConfigured,
  } = useAuth();
  const { publishedProducts, orders } = useStore();

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState(createEmptyAddressForm);
  const [editingAddressId, setEditingAddressId] = useState('');
  const [addressError, setAddressError] = useState('');
  const [authError, setAuthError] = useState('');
  const [authActionLoading, setAuthActionLoading] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams(next === 'profile' ? {} : { tab: next });
  };

  const wishlistProducts = publishedProducts.filter((p) => wishlist.includes(p.id));
  const myOrders = user
    ? orders.filter((o) => o.userId === user.uid || o.customerEmail === user.email)
    : [];

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressError('');
    if (isFirebaseConfigured && !user?.uid) {
      setAddressError('Sign in to save a delivery address to your account.');
      return;
    }

    const deliveryAddress = normalizeDeliveryAddress(addrForm);
    const validationError = validateDeliveryAddress(deliveryAddress);
    if (validationError) {
      setAddressError(validationError);
      return;
    }

    try {
      await saveAddress({
        ...deliveryAddress,
        ...(editingAddressId ? { id: editingAddressId } : {}),
        label: addrForm.label.trim() || 'Saved',
        isDefault: addrForm.isDefault,
      });
      setShowAddrForm(false);
      setEditingAddressId('');
      setAddrForm(createEmptyAddressForm());
    } catch (err) {
      setAddressError(err.message || 'Could not save this address.');
    }
  };

  const editAddress = (address) => {
    setAddrForm({
      ...createEmptyAddressForm(),
      ...normalizeDeliveryAddress(address),
      label: address.label || 'Saved',
      isDefault: Boolean(address.isDefault),
    });
    setEditingAddressId(address.id);
    setAddressError('');
    setShowAddrForm(true);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthActionLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(getGoogleSignInErrorMessage(error));
    } finally {
      setAuthActionLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    setAuthActionLoading(true);
    try {
      await logout();
    } catch (error) {
      setAuthError(error.message || 'Could not sign out. Please try again.');
    } finally {
      setAuthActionLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div>
        <PageHeader
          eyebrow="Customer Portal"
          title="My Account"
          subtitle="Restoring your saved sign-in."
          breadcrumbs={[{ label: 'My Account' }]}
        />
        <div
          role="status"
          className="min-h-48 flex items-center justify-center gap-2 text-sm font-semibold text-[#174332]"
        >
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Checking your account…
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Customer Portal"
        title="My Account"
        subtitle={
          user
            ? `Signed in as ${profile?.name || user.displayName || user.email}`
            : 'Manage your wishlist, shipping addresses, and order preferences.'
        }
        breadcrumbs={[{ label: 'My Account' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {authError && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            {authError}
          </p>
        )}
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-[#E7DEC9] pb-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'profile', label: 'Profile Overview', icon: User },
              { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
              { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#174332] text-[#FAF6F0]'
                      : 'bg-white border border-[#E7DEC9] text-[#174332] hover:bg-[#F1E9DC]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}

            <Link
              to="/my-orders"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E7DEC9] text-[#174332] hover:bg-[#F1E9DC] text-xs sm:text-sm font-semibold transition-colors"
            >
              <Package className="w-4 h-4" />
              My Orders ({myOrders.length})
            </Link>
          </div>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={authActionLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {authActionLoading ? (
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="w-3.5 h-3.5" />
              )}
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-[#C89B3C] text-[#17251D] text-xs font-bold"
            >
              Sign In / Register
            </Link>
          )}
        </div>

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#174332]">
                Personal Details
              </h2>
              {user ? (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#F1E9DC]">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 rounded-full border border-[#E0D4BE] object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#174332] text-lg font-bold text-[#DFBA66]">
                        {(profile?.name || user.displayName || 'T')[0].toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-[#17251D]">
                        {profile?.name || user.displayName || 'Customer'}
                      </p>
                      <p className="text-xs text-[#46534A]">
                        {isGoogleUser ? 'Google account' : 'Signed-in customer'}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-[#46534A]">Full Name</p>
                    <p className="font-semibold text-[#17251D]">
                      {profile?.name || user.displayName || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#46534A]">Email</p>
                    <p className="font-semibold text-[#17251D]">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#46534A]">Phone</p>
                    <p className="font-semibold text-[#17251D]">{profile?.phone || 'Not added'}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-[#46534A]">
                    Sign in to save your profile, delivery addresses, and order history across
                    devices.
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={!isFirebaseConfigured || authActionLoading}
                    className="w-full rounded-xl bg-[#174332] px-5 py-2.5 text-xs font-bold text-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {authActionLoading ? 'Connecting to Google…' : 'Continue with Google'}
                  </button>
                  <div className="flex gap-3">
                    <Link
                      to="/login"
                      className="px-5 py-2.5 rounded-xl border border-[#174332] text-[#174332] text-xs font-bold"
                    >
                      Customer Login
                    </Link>
                    <Link
                      to="/register"
                      className="px-5 py-2.5 rounded-xl border border-[#174332] text-[#174332] text-xs font-bold"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#174332]">
                Quick Shortcuts
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/my-orders"
                  className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] hover:border-[#C89B3C] transition-colors"
                >
                  <Package className="w-5 h-5 text-[#C89B3C] mb-2" />
                  <p className="font-bold text-sm text-[#17251D]">Track Orders</p>
                  <p className="text-xs text-[#46534A] mt-0.5">Live delivery status</p>
                </Link>
                <Link
                  to="/#customer-reviews"
                  className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] hover:border-[#C89B3C] transition-colors"
                >
                  <MessageSquareText className="w-5 h-5 text-[#C89B3C] mb-2" />
                  <p className="font-bold text-sm text-[#17251D]">Customer Reviews</p>
                  <p className="text-xs text-[#46534A] mt-0.5">
                    Read approved reviews or share your feedback
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => switchTab('addresses')}
                  className="text-left p-4 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] hover:border-[#C89B3C] transition-colors cursor-pointer"
                >
                  <MapPin className="w-5 h-5 text-[#C89B3C] mb-2" />
                  <p className="font-bold text-sm text-[#17251D]">Manage Addresses</p>
                  <p className="text-xs text-[#46534A] mt-0.5">{addresses.length} saved</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ADDRESSES TAB */}
        {tab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#17251D]">
                Saved Delivery Addresses
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (showAddrForm) {
                    setShowAddrForm(false);
                    setEditingAddressId('');
                    setAddressError('');
                  } else {
                    setAddrForm(createEmptyAddressForm());
                    setEditingAddressId('');
                    setAddressError('');
                    setShowAddrForm(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showAddrForm ? 'Cancel' : 'Add Address'}
              </button>
            </div>

            {showAddrForm && (
              <form
                onSubmit={handleAddAddress}
                className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {addressError && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {addressError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Address Label
                  </label>
                  <input
                    type="text"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    placeholder="Home / Office"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    autoComplete="name"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    autoComplete="tel"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    House / Building Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrForm.houseBuilding}
                    onChange={(e) => setAddrForm({ ...addrForm, houseBuilding: e.target.value })}
                    autoComplete="address-line1"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    House Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={addrForm.houseNumber}
                    onChange={(e) => setAddrForm({ ...addrForm, houseNumber: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Street / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrForm.streetLocality}
                    onChange={(e) => setAddrForm({ ...addrForm, streetLocality: e.target.value })}
                    autoComplete="address-line2"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Post Office *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrForm.postOffice}
                    onChange={(e) => setAddrForm({ ...addrForm, postOffice: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrForm.district}
                    onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    State *
                  </label>
                  <select
                    required
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={addrForm.pincode}
                    onChange={(e) =>
                      setAddrForm({
                        ...addrForm,
                        pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#174332] mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={addrForm.landmark}
                    onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#174332]">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                    />
                    Set as default shipping address
                  </label>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-xs font-bold cursor-pointer"
                  >
                    {editingAddressId ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <EmptyState
                icon={MapPin}
                title="No saved addresses yet"
                description="Add a delivery address for faster checkout."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-2xl border border-[#E7DEC9] p-5 flex justify-between gap-4"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#17251D]">{addr.fullName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E0D4BE] text-[10px] font-bold text-[#174332]">
                          {addr.label || 'Saved'}
                        </span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" /> Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#174332] font-medium">{addr.phone}</p>
                      {formatDeliveryAddressLines(addr).map((line, index) => (
                        <p key={`${addr.id}-line-${index}`} className="text-[#46534A]">
                          {line}
                        </p>
                      ))}
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => editAddress(addr)}
                          className="p-2 text-[#174332] hover:bg-[#FAF6F0] rounded-lg cursor-pointer"
                          aria-label="Edit address"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          className="p-2 text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                          aria-label="Delete address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => saveAddress({ ...addr, isDefault: true })}
                          className="text-xs font-semibold text-[#174332] hover:underline cursor-pointer"
                        >
                          Make Default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WISHLIST TAB */}
        {tab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Tap the heart icon on any TALLOW pickle jar to save your favourites here."
                actionLabel="Browse Pickles"
                actionTo="/shop"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
