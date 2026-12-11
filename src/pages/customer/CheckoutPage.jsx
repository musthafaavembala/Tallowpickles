import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  CheckCircle2,
  MessageCircle,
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
import { buildWhatsAppOrderUrl } from '../../utils/whatsappOrder';
import {
  formatDeliveryAddressLines,
  INDIAN_STATES,
  normalizeDeliveryAddress,
  validateDeliveryAddress,
} from '../../utils/addresses';

export default function CheckoutPage() {
  const { items: cartItems, clearCart } = useCart();
  const { user, profile, addresses, saveAddress, authLoading } = useAuth();
  const { settings, products, loadingProducts } = useStore();
  const savedAddresses = user?.uid ? addresses : [];
  const checkoutItems = cartItems.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    const selectedWeight = product?.weights?.find((weight) => weight.weight === item.weight);
    const currentPrice = Number(selectedWeight?.price);
    const stockIsConfigured =
      selectedWeight?.stock !== undefined &&
      selectedWeight?.stock !== null &&
      selectedWeight?.stock !== '';
    const currentStock = stockIsConfigured ? Number(selectedWeight.stock) : null;
    return {
      ...item,
      name: product?.name || item.name,
      category: product?.category || item.category,
      price: Number.isSafeInteger(currentPrice) ? currentPrice : Number(item.price),
      image:
        product?.primaryImage ||
        (Array.isArray(product?.images) ? product.images[0] : '') ||
        item.image,
      availableForCheckout:
        product?.published === true &&
        product.available !== false &&
        Number.isSafeInteger(currentPrice) &&
        currentPrice > 0 &&
        (!stockIsConfigured ||
          (Number.isSafeInteger(currentStock) && currentStock >= item.quantity)) &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0,
    };
  });
  const unavailableItems = checkoutItems.filter((item) => !item.availableForCheckout);
  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [useNewAddress, setUseNewAddress] = useState(true);
  const [editingAddressId, setEditingAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [whatsappConfirmed, setWhatsappConfirmed] = useState(false);

  const [form, setForm] = useState({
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
  });

  useEffect(() => {
    setForm((current) => ({
      ...current,
      fullName: current.fullName || profile?.name || '',
      phone: current.phone || profile?.phone || '',
    }));
  }, [profile?.name, profile?.phone]);

  const freeThreshold = Number(settings.freeShippingThreshold ?? 999);
  const shippingCharge =
    subtotal >= freeThreshold ? 0 : Number(settings.shippingCharge ?? 79);
  const totalAmount = subtotal + shippingCharge;
  const selectedSavedAddress = savedAddresses.find((address) => address.id === selectedAddressId);
  const addressToReview = useNewAddress ? form : selectedSavedAddress;

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm font-semibold text-[#174332]">
        Checking your sign-in...
      </div>
    );
  }

  if (!user?.uid) {
    return <Navigate to="/login?redirect=%2Fcheckout" replace />;
  }

  if (loadingProducts) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm font-semibold text-[#174332]">
        Checking current product details...
      </div>
    );
  }

  if (whatsappConfirmed) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#174332] mt-5">
          WhatsApp Order Request Sent
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#46534A] leading-relaxed">
          Thank you. TALLOW will confirm product availability and delivery details with you
          directly on WhatsApp. UPI payment instructions, if selected, will be sent by the
          owner there. No payment was collected on this website.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="px-6 py-3 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F]"
          >
            Continue Shopping
          </Link>
          <Link
            to="/"
            className="px-6 py-3 rounded-xl border border-[#E0D4BE] text-[#174332] font-bold text-sm hover:bg-[#FAF6F0]"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={Truck}
          title="Your cart is empty"
          description="Add TALLOW pickle jars to your cart before proceeding to checkout."
          actionLabel="Shop Pickles"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setError('');
    setWhatsappConfirmed(false);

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

    if (unavailableItems.length > 0) {
      setError('One or more products are unavailable. Review your cart before continuing.');
      return;
    }

    let orderUrl;
    try {
      orderUrl = buildWhatsAppOrderUrl({
        whatsappNumber: settings.whatsappNumber,
        customer: shippingAddress,
        shippingAddress,
        items: checkoutItems.map((item) => ({
          name: item.name,
          weight: item.weight,
          price: item.price,
          quantity: item.quantity,
        })),
        shippingCharge,
        totalAmount,
        paymentMethod,
      });
    } catch (orderError) {
      setError(orderError.message || 'Unable to prepare the WhatsApp order message.');
      return;
    }

    const whatsappWindow = window.open(orderUrl, '_blank');
    if (!whatsappWindow) {
      setError('Allow pop-ups for this site to open your WhatsApp order message.');
      return;
    }
    whatsappWindow.opener = null;
    setWhatsappUrl(orderUrl);
    setWhatsappOpened(true);

    if (useNewAddress && user?.uid && form.saveForFuture) {
      setSubmitting(true);
      saveAddress({
        ...shippingAddress,
        ...(editingAddressId ? { id: editingAddressId } : {}),
        label: 'Home',
        isDefault:
          addresses.find((address) => address.id === editingAddressId)?.isDefault ||
          addresses.length === 0,
      })
        .catch((saveError) => {
          setError(`WhatsApp opened, but the address could not be saved: ${saveError.message}`);
        })
        .finally(() => setSubmitting(false));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="WhatsApp Order"
        title="Shipping & Delivery"
        breadcrumbs={[
          { label: 'Cart', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      {whatsappOpened && (
        <div
          role="status"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
        >
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
            <h2 className="font-bold text-emerald-950">WhatsApp is ready</h2>
            <p className="text-sm text-emerald-900">
              Review the prefilled order in WhatsApp and tap <strong>Send</strong>. Return here
              afterward to confirm that you sent it.
            </p>
            <p className="text-xs text-emerald-900">
              This website cannot verify WhatsApp delivery. Confirm only after sending the message.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-[#174332] text-white text-xs font-bold"
              >
                Reopen WhatsApp message
              </a>
              <button
                type="button"
                onClick={() => {
                  setWhatsappOpened(false);
                  setWhatsappUrl('');
                }}
                className="px-4 py-2 rounded-lg border border-emerald-300 text-emerald-950 text-xs font-bold"
              >
                Edit order details
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setWhatsappConfirmed(true);
                }}
                className="px-4 py-2 rounded-lg border border-emerald-300 text-emerald-950 text-xs font-bold"
              >
                I sent the WhatsApp message
              </button>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handlePlaceOrder}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-8 space-y-6">
          {unavailableItems.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900">
              One or more cart items are no longer available or have insufficient stock.{' '}
              <Link to="/cart" className="font-bold underline">
                Review your cart
              </Link>
              .
            </div>
          )}

          {/* 1. Shipping Address */}
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#C89B3C]" />
                <h2 className="font-display text-2xl font-bold text-[#17251D]">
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
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#174332] hover:text-[#A67C24] cursor-pointer"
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
                          ? 'border-[#174332] bg-[#FAF6F0]'
                          : 'border-[#E7DEC9] hover:border-[#C89B3C]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={active}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 accent-[#174332]"
                        />
                        <div className="text-xs sm:text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#17251D]">{addr.fullName}</span>
                            {addr.label && (
                              <span className="px-2 py-0.5 rounded-full bg-[#174332] text-[#DFBA66] text-[10px] font-bold">
                                {addr.label}
                              </span>
                            )}
                          </div>
                          {formatDeliveryAddressLines(addr).map((line, index) => (
                            <p key={`${addr.id}-${index}`} className="text-[#46534A]">{line}</p>
                          ))}
                          <p className="text-[#174332] font-medium">Phone: {addr.phone}</p>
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
                  className="px-4 py-2 rounded-xl border border-[#E0D4BE] text-xs font-bold text-[#174332] disabled:opacity-50 cursor-pointer"
                >
                  Edit Selected Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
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
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Enter your mobile number"
                    autoComplete="tel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    House / Building Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line1"
                    value={form.houseBuilding}
                    onChange={(e) => setForm({ ...form, houseBuilding: e.target.value })}
                    placeholder="Enter house or building name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    House Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.houseNumber}
                    onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                    placeholder="Optional house number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    Street / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line2"
                    value={form.streetLocality}
                    onChange={(e) => setForm({ ...form, streetLocality: e.target.value })}
                    placeholder="Enter street or locality"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    Post Office *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.postOffice}
                    onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                    placeholder="Enter post office"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="Enter district"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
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
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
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
                    placeholder="Enter 6-digit PIN code"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#174332] mb-1.5">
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
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-[#174332]">
                    <input
                      type="checkbox"
                      checked={form.saveForFuture}
                      onChange={(e) =>
                        setForm({ ...form, saveForFuture: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#174332]"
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
              <h2 className="font-display text-2xl font-bold text-[#17251D]">
                2. Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm.id;
                return (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                      selected
                        ? 'border-[#174332] bg-[#FAF6F0]'
                        : 'border-[#E7DEC9] hover:border-[#C89B3C]/60'
                    } cursor-pointer`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-[#174332]"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-[#17251D]">{pm.label}</span>
                      <p className="text-xs text-[#46534A] mt-1">{pm.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <p className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] text-xs text-[#46534A]">
              Your order request is sent only through WhatsApp. No payment is collected on this
              website.
            </p>
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 sticky top-28 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#17251D]">
              Order Review ({checkoutItems.reduce((sum, item) => sum + item.quantity, 0)} jars)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#F1E9DC]">
              {checkoutItems.map((item) => (
                <div key={item.key} className="pt-3 first:pt-0 flex items-center gap-3">
                  <OptimizedImage
                    src={item.image}
                    alt={item.name}
                    fit="contain"
                    containerClassName="w-12 h-12 rounded-lg border border-[#E7DEC9] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#17251D] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#46534A]">
                      {item.weight} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#174332]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] p-4 text-xs space-y-1">
              <p className="font-bold uppercase tracking-wider text-[#174332]">
                Delivery Address Confirmation
              </p>
              {addressToReview ? (
                <>
                  <p className="font-semibold text-[#17251D]">
                    {addressToReview.fullName || 'Recipient name'}
                  </p>
                  {formatDeliveryAddressLines(addressToReview).map((line, index) => (
                    <p key={`review-address-${index}`} className="text-[#46534A]">{line}</p>
                  ))}
                  {addressToReview.phone && (
                    <p className="text-[#174332]">Mobile: {addressToReview.phone}</p>
                  )}
                </>
              ) : (
                <p className="text-[#46534A]">Enter a delivery address to review it here.</p>
              )}
            </div>

            <div className="border-t border-[#F1E9DC] pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#46534A]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#17251D]">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#46534A]">
                <span>Shipping</span>
                <span className="font-semibold text-[#17251D]">
                  {shippingCharge === 0 ? (
                    <span className="text-emerald-700">FREE</span>
                  ) : (
                    formatCurrency(shippingCharge)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#F1E9DC]">
                <span className="font-bold text-[#17251D]">Total Amount</span>
                <span className="text-2xl font-bold text-[#174332]">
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
              disabled={
                submitting || whatsappOpened || unavailableItems.length > 0
              }
              className="w-full py-3.5 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Saving address...'
                  : `Send Order on WhatsApp · ${formatCurrency(totalAmount)}`}
              </span>
            </button>

            <p className="text-[11px] text-center text-[#46534A]/75 flex items-center justify-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#C89B3C]" />
              No order record or payment is created on this website.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
