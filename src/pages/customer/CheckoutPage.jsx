import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Plus,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import OptimizedImage from '../../components/common/OptimizedImage';
import { PAYMENT_METHODS } from '../../services/paymentService';
import { formatCurrency } from '../../utils/formatters';
import {
  formatDeliveryAddressLines,
  INDIAN_STATES,
  normalizeDeliveryAddress,
  validateDeliveryAddress,
} from '../../utils/addresses';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart, addToast } = useCart();
  const { user, profile, addresses, saveAddress } = useAuth();
  const { settings, placeOrder } = useStore();
  const savedAddresses = user?.uid ? addresses : [];

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [useNewAddress, setUseNewAddress] = useState(true);
  const [editingAddressId, setEditingAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(settings.codEnabled ? 'cod' : 'razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: profile?.name || '',
    phone: profile?.phone || '',
    email: user?.email || profile?.email || '',
    houseBuilding: '',
    houseNumber: '',
    streetLocality: '',
    postOffice: '',
    district: '',
    state: '',
    pincode: '',
    landmark: '',
    saveForFuture: false,
  });

  useEffect(() => {
    setForm((current) => ({
      ...current,
      fullName: current.fullName || profile?.name || '',
      phone: current.phone || profile?.phone || '',
      email: current.email || user?.email || profile?.email || '',
    }));
  }, [profile?.email, profile?.name, profile?.phone, user?.email]);

  const freeThreshold = Number(settings.freeShippingThreshold || 999);
  const shippingCharge = subtotal >= freeThreshold ? 0 : Number(settings.shippingCharge || 79);
  const codFee = paymentMethod === 'cod' ? Number(settings.codFee || 0) : 0;
  const totalAmount = subtotal + shippingCharge + codFee;
  const selectedSavedAddress = savedAddresses.find((address) => address.id === selectedAddressId);
  const addressToReview = useNewAddress ? form : selectedSavedAddress;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={Truck}
          title="Your cart is empty"
          description="Add TELLOW pickle jars to your cart before proceeding to checkout."
          actionLabel="Shop Pickles"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    let shippingAddress;
    if (useNewAddress) {
      shippingAddress = normalizeDeliveryAddress(form);
    } else if (selectedSavedAddress) {
      shippingAddress = normalizeDeliveryAddress(selectedSavedAddress);
    } else {
      setError('Please select a shipping address.');
      return;
    }

    const addressError = validateDeliveryAddress(shippingAddress);
    if (addressError) {
      setError(addressError);
      return;
    }

    const customerEmail = form.email.trim() || user?.email || '';
    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      setError('Enter a valid email address for order confirmation.');
      return;
    }

    if (paymentMethod !== 'cod') {
      setError(
        'Online payment gateway (Razorpay / UPI / Cards) will be enabled in Phase 2. Please choose Cash on Delivery to complete this order.'
      );
      return;
    }

    if (!settings.codEnabled) {
      setError('Cash on Delivery is currently disabled by Store Settings.');
      return;
    }

    setSubmitting(true);
    try {
      if (useNewAddress && user?.uid && form.saveForFuture) {
        await saveAddress({
          ...shippingAddress,
          ...(editingAddressId ? { id: editingAddressId } : {}),
          label: 'Home',
          isDefault:
            addresses.find((address) => address.id === editingAddressId)?.isDefault ||
            addresses.length === 0,
        });
      }

      const created = await placeOrder({
        customerName: shippingAddress.fullName,
        customerEmail,
        customerPhone: shippingAddress.phone,
        shippingAddress,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          category: i.category,
          weight: i.weight,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
        subtotal,
        shippingCharge: shippingCharge + codFee,
        totalAmount,
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pay on Delivery',
      });

      clearCart();
      addToast(`Order ${created.id} placed successfully!`);
      navigate(`/order-confirmation/${created.id}`, { state: { order: created } });
    } catch (err) {
      setError(err.message || 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Secure Checkout"
        title="Shipping & Delivery"
        breadcrumbs={[
          { label: 'Cart', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <form
        onSubmit={handlePlaceOrder}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-8 space-y-6">
          {!user && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950">
              <span>
                Have a TELLOW account? Sign in to use saved addresses and sync orders to your profile.
              </span>
              <Link
                to="/login?redirect=/checkout"
                className="font-bold text-[#3B2314] underline shrink-0"
              >
                Customer Login →
              </Link>
            </div>
          )}

          {/* 1. Shipping Address */}
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#C89B3C]" />
                <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">
                  1. Delivery Address
                </h2>
              </div>
              {savedAddresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (useNewAddress) {
                      const defaultAddress =
                        savedAddresses.find((address) => address.isDefault) || savedAddresses[0];
                      setSelectedAddressId((current) => current || defaultAddress.id);
                      setUseNewAddress(false);
                    } else {
                      setUseNewAddress(true);
                      setEditingAddressId('');
                      setForm((current) => ({
                        ...current,
                        fullName: profile?.name || '',
                        phone: profile?.phone || '',
                        houseBuilding: '',
                        houseNumber: '',
                        streetLocality: '',
                        postOffice: '',
                        district: '',
                        state: '',
                        pincode: '',
                        landmark: '',
                        saveForFuture: false,
                      }));
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#3B2314] hover:text-[#A67C24] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {useNewAddress ? 'Use Saved Address' : 'Add New Address'}
                </button>
              )}
            </div>

            {!useNewAddress && savedAddresses.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {savedAddresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <label
                      key={addr.id}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        active
                          ? 'border-[#3B2314] bg-[#FAF6F0]'
                          : 'border-[#E7DEC9] hover:border-[#C89B3C]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={active}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 accent-[#3B2314]"
                        />
                        <div className="text-xs sm:text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#1E1C1A]">{addr.fullName}</span>
                            {addr.label && (
                              <span className="px-2 py-0.5 rounded-full bg-[#3B2314] text-[#DFBA66] text-[10px] font-bold">
                                {addr.label}
                              </span>
                            )}
                          </div>
                          {formatDeliveryAddressLines(addr).map((line, index) => (
                            <p key={`${addr.id}-${index}`} className="text-[#4A443F]">{line}</p>
                          ))}
                          <p className="text-[#3B2314] font-medium">Phone: {addr.phone}</p>
                          {validateDeliveryAddress(addr) && (
                            <p className="pt-1 text-amber-800 font-semibold">
                              This saved address needs updating before checkout.
                            </p>
                          )}
                        </div>
                      </div>
                    </label>
                  );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!selectedSavedAddress}
                  onClick={() => {
                    if (!selectedSavedAddress) return;
                    setForm((current) => ({
                      ...current,
                      ...normalizeDeliveryAddress(selectedSavedAddress),
                      saveForFuture: true,
                    }));
                    setEditingAddressId(selectedSavedAddress.id);
                    setUseNewAddress(true);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E0D4BE] text-xs font-bold text-[#3B2314] disabled:opacity-50 cursor-pointer"
                >
                  Edit Selected Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Recipient full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98470 00000"
                    autoComplete="tel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Email Address (for tracking updates) *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    House / Building Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line1"
                    value={form.houseBuilding}
                    onChange={(e) => setForm({ ...form, houseBuilding: e.target.value })}
                    placeholder="Palm Grove Residency"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    House Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.houseNumber}
                    onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                    placeholder="42"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Street / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line2"
                    value={form.streetLocality}
                    onChange={(e) => setForm({ ...form, streetLocality: e.target.value })}
                    placeholder="100 Feet Road, Indiranagar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Post Office *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.postOffice}
                    onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                    placeholder="Indiranagar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="Bengaluru Urban"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    State *
                  </label>
                  <select
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      })
                    }
                    placeholder="682036"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    placeholder="Near Metro Station"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                {user?.uid && (
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-[#3B2314]">
                    <input
                      type="checkbox"
                      checked={form.saveForFuture}
                      onChange={(e) =>
                        setForm({ ...form, saveForFuture: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#3B2314]"
                    />
                    Save this address for future orders
                  </label>
                )}
              </div>
            )}
          </div>

          {/* 2. Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-5 h-5 text-[#C89B3C]" />
              <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">
                2. Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm.id;
                const isAvailable = pm.id === 'cod' ? settings.codEnabled : false;
                return (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                      selected
                        ? 'border-[#3B2314] bg-[#FAF6F0]'
                        : 'border-[#E7DEC9] hover:border-[#C89B3C]/60'
                    } ${pm.phase2 ? 'opacity-85' : 'cursor-pointer'}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-[#3B2314]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#1E1C1A]">
                          {pm.label}
                        </span>
                        {pm.phase2 ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                            Phase 2 Integration Ready
                          </span>
                        ) : isAvailable ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                            Available Now
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold uppercase">
                            Unavailable
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4A443F] mt-1">{pm.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod !== 'cod' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Online Payment Gateway Scheduled for Phase 2</p>
                  <p className="mt-1 leading-relaxed">
                    TELLOW never collects or stores card numbers directly. Live Razorpay, UPI,
                    Debit &amp; Credit Card processing will be activated in the next phase via
                    verified server-side checkout sessions. Please select{' '}
                    <strong>Cash on Delivery (COD)</strong> to place your order today.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 sticky top-28 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">
              Order Review ({items.reduce((s, i) => s + i.quantity, 0)} jars)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#F1E9DC]">
              {items.map((item) => (
                <div key={item.key} className="pt-3 first:pt-0 flex items-center gap-3">
                  <OptimizedImage
                    src={item.image}
                    alt={item.name}
                    fit="contain"
                    containerClassName="w-12 h-12 rounded-lg border border-[#E7DEC9] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1E1C1A] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#4A443F]">
                      {item.weight} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#3B2314]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] p-4 text-xs space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#3B2314]">
                Delivery Address Confirmation
              </p>
              {addressToReview ? (
                <>
                  <p className="font-semibold text-[#1E1C1A]">
                    {addressToReview.fullName || 'Recipient name'}
                  </p>
                  {formatDeliveryAddressLines(addressToReview).map((line, index) => (
                    <p key={`review-address-${index}`} className="text-[#4A443F]">{line}</p>
                  ))}
                  {addressToReview.phone && (
                    <p className="text-[#3B2314]">Mobile: {addressToReview.phone}</p>
                  )}
                </>
              ) : (
                <p className="text-[#4A443F]">Enter a delivery address to review it here.</p>
              )}
            </div>

            <div className="border-t border-[#F1E9DC] pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#4A443F]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1E1C1A]">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#4A443F]">
                <span>Shipping</span>
                <span className="font-semibold text-[#1E1C1A]">
                  {shippingCharge === 0 ? (
                    <span className="text-emerald-700">FREE</span>
                  ) : (
                    formatCurrency(shippingCharge)
                  )}
                </span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between text-[#4A443F]">
                  <span>COD Handling</span>
                  <span className="font-semibold text-[#1E1C1A]">{formatCurrency(codFee)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#F1E9DC]">
                <span className="font-bold text-[#1E1C1A]">Payable Total</span>
                <span className="text-2xl font-bold text-[#3B2314]">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || paymentMethod !== 'cod'}
              className="w-full py-3.5 rounded-xl bg-[#3B2314] text-[#FAF6F0] font-bold text-sm hover:bg-[#5A3823] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Confirming Order...'
                  : paymentMethod === 'cod'
                    ? `Place COD Order · ${formatCurrency(totalAmount)}`
                    : 'Select Cash on Delivery to Order'}
              </span>
            </button>

            <p className="text-[11px] text-center text-[#4A443F]/75 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#C89B3C]" />
              Courier-ready dispatch · Track anytime in My Orders
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
