import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { formatCurrency, formatProductDisplayName } from '../../utils/formatters';
import { buildWhatsAppOrderUrl } from '../../utils/whatsappOrder';
import {
  formatDeliveryAddressLines,
  INDIAN_STATES,
  normalizeDeliveryAddress,
  validateDeliveryAddress,
} from '../../utils/addresses';

export default function CheckoutPage() {
  const { items: cartItems, clearCart } = useCart();
  const { user, profile, addresses, saveAddress } = useAuth();
  const { settings, publishedProducts, loadingProducts } = useStore();
  const savedAddresses = user?.uid ? addresses : [];
  const checkoutItems = cartItems.map((item) => {
    const product = publishedProducts.find((candidate) => candidate.id === item.productId);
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

  if (loadingProducts) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm font-medium text-[#636159]">
        Checking current product details...
      </div>
    );
  }

  if (whatsappConfirmed) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto w-14 h-14 rounded-full bg-white border border-[#E4E4DE] text-[#174332] flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18] mt-5">
          WhatsApp Order Request Sent
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#636159] leading-relaxed">
          Thank you. TALLOW will confirm product availability and delivery details with you
          directly on WhatsApp. UPI payment instructions, if selected, will be sent by the
          owner there. No payment was collected on this website.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="px-6 py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326]"
          >
            Continue Shopping
          </Link>
          <Link
            to="/"
            className="px-6 py-3 rounded-md border border-[#E4E4DE] bg-white text-[#1C1B18] font-medium text-sm hover:border-[#1C1B18]"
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
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 space-y-3">
            <h2 className="font-semibold text-emerald-950">WhatsApp is ready</h2>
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
                className="px-4 py-2 rounded-md bg-[#174332] text-white text-xs font-medium"
              >
                Reopen WhatsApp message
              </a>
              <button
                type="button"
                onClick={() => {
                  setWhatsappOpened(false);
                  setWhatsappUrl('');
                }}
                className="px-4 py-2 rounded-md border border-emerald-300 text-emerald-950 text-xs font-medium cursor-pointer"
              >
                Edit order details
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setWhatsappConfirmed(true);
                }}
                className="px-4 py-2 rounded-md border border-emerald-300 text-emerald-950 text-xs font-medium cursor-pointer"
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
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-900">
              One or more cart items are no longer available or have insufficient stock.{' '}
              <Link to="/cart" className="font-semibold underline">
                Review your cart
              </Link>
              .
            </div>
          )}

          {/* 1. Shipping Address */}
          <div className="bg-white rounded-lg border border-[#E4E4DE] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#174332]" strokeWidth={1.5} />
                <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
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
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#174332] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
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
                      className={`p-4 rounded-md border cursor-pointer transition-colors ${
                        active
                          ? 'border-[#174332] bg-[#FAF9F5]'
                          : 'border-[#E4E4DE] hover:border-[#1C1B18]'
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
                            <span className="font-semibold text-[#1C1B18]">{addr.fullName}</span>
                            {addr.label && (
                              <span className="px-2 py-0.5 rounded-full border border-[#E4E4DE] bg-white text-[#174332] text-[10px] font-semibold">
                                {addr.label}
                              </span>
                            )}
                          </div>
                          {formatDeliveryAddressLines(addr).map((line, index) => (
                            <p key={`${addr.id}-${index}`} className="text-[#636159]">{line}</p>
                          ))}
                          <p className="text-[#1C1B18] font-medium">Phone: {addr.phone}</p>
                          {validateDeliveryAddress(addr) && (
                            <p className="pt-1 text-amber-800 font-medium">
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
                  className="px-4 py-2 rounded-md border border-[#E4E4DE] text-xs font-medium text-[#1C1B18] hover:border-[#1C1B18] disabled:opacity-50 cursor-pointer"
                >
                  Edit Selected Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Recipient full name"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Enter your mobile number"
                    autoComplete="tel"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    House / Building Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line1"
                    value={form.houseBuilding}
                    onChange={(e) => setForm({ ...form, houseBuilding: e.target.value })}
                    placeholder="Enter house or building name"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    House Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.houseNumber}
                    onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                    placeholder="Optional house number"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    Street / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="address-line2"
                    value={form.streetLocality}
                    onChange={(e) => setForm({ ...form, streetLocality: e.target.value })}
                    placeholder="Enter street or locality"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    Post Office *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.postOffice}
                    onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                    placeholder="Enter post office"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="Enter district"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    State *
                  </label>
                  <select
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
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
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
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
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    placeholder="Near Metro Station"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                  />
                </div>
                {user?.uid && (
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-[#1C1B18]">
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
          <div className="bg-white rounded-lg border border-[#E4E4DE] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-5 h-5 text-[#174332]" strokeWidth={1.5} />
              <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
                2. Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm.id;
                return (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 rounded-md border transition-colors ${
                      selected
                        ? 'border-[#174332] bg-[#FAF9F5]'
                        : 'border-[#E4E4DE] hover:border-[#1C1B18]'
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
                      <span className="font-semibold text-sm text-[#1C1B18]">{pm.label}</span>
                      <p className="text-xs text-[#636159] mt-1">{pm.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <p className="p-3 rounded-md bg-[#FAF9F5] border border-[#E4E4DE] text-xs text-[#636159]">
              Your order request is sent only through WhatsApp. No payment is collected on this
              website.
            </p>
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-lg border border-[#E4E4DE] p-6 sticky top-28 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
              Order Review ({checkoutItems.reduce((sum, item) => sum + item.quantity, 0)} jars)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#E4E4DE]">
              {checkoutItems.map((item) => (
                <div key={item.key} className="pt-3 first:pt-0 flex items-center gap-3">
                  <OptimizedImage
                    src={item.image}
                    alt={formatProductDisplayName(item.name)}
                    fit="contain"
                    containerClassName="w-12 h-12 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#1C1B18] truncate">
                      {formatProductDisplayName(item.name)}
                    </p>
                    <p className="text-[11px] text-[#636159]">
                      {item.weight} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#1C1B18]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-md bg-[#FAF9F5] border border-[#E4E4DE] p-4 text-xs space-y-1">
              <p className="font-semibold uppercase tracking-wider text-[#174332]">
                Delivery Address Confirmation
              </p>
              {addressToReview ? (
                <>
                  <p className="font-semibold text-[#1C1B18]">
                    {addressToReview.fullName || 'Recipient name'}
                  </p>
                  {formatDeliveryAddressLines(addressToReview).map((line, index) => (
                    <p key={`review-address-${index}`} className="text-[#636159]">{line}</p>
                  ))}
                  {addressToReview.phone && (
                    <p className="text-[#1C1B18]">Mobile: {addressToReview.phone}</p>
                  )}
                </>
              ) : (
                <p className="text-[#636159]">Enter a delivery address to review it here.</p>
              )}
            </div>

            <div className="border-t border-[#E4E4DE] pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#636159]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1C1B18] tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#636159]">
                <span>Shipping</span>
                <span className="font-semibold text-[#1C1B18] tabular-nums">
                  {shippingCharge === 0 ? (
                    <span className="text-[#174332]">FREE</span>
                  ) : (
                    formatCurrency(shippingCharge)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E4E4DE]">
                <span className="font-semibold text-[#1C1B18]">Total Amount</span>
                <span className="text-2xl font-semibold tabular-nums text-[#1C1B18]">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                submitting || whatsappOpened || unavailableItems.length > 0
              }
              className="w-full py-3.5 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] disabled:bg-[#E4E4DE] disabled:text-[#636159] disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
              <span>
                {submitting
                  ? 'Saving address...'
                  : `Send Order on WhatsApp · ${formatCurrency(totalAmount)}`}
              </span>
            </button>

            <p className="text-[11px] text-center text-[#636159] flex items-center justify-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#174332]" strokeWidth={1.5} />
              No order record or payment is created on this website.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
