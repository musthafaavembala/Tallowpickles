import { useState } from 'react';
import {
  Package,
  Search,
  CheckCircle2,
  Truck,
  Clock,
  XCircle,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import OptimizedImage from '../../components/common/OptimizedImage';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  ORDER_STATUS_COLORS,
} from '../../utils/formatters';
import { formatDeliveryAddressLines } from '../../utils/addresses';

const TRACKING_STEPS = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export default function MyOrdersPage() {
  const { orders } = useStore();
  const { user } = useAuth();
  const { addToast } = useCart();
  const [lookupId, setLookupId] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState('');

  const ownOrders = user ? orders.filter((order) => order.userId === user.uid) : [];
  const visibleOrders = ownOrders.filter(
    (order) =>
      !lookupId.trim() ||
      order.id?.toLowerCase().includes(lookupId.trim().toLowerCase())
  );

  const copyTrackingNumber = async (order) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.');
      }
      await navigator.clipboard.writeText(order.trackingNumber);
      setCopiedOrderId(order.id);
      addToast('Tracking number copied.');
    } catch (error) {
      addToast(error.message || 'Could not copy the tracking number.', 'error');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Order History & Tracking"
        title="My Orders"
        subtitle="View order status and any courier details shared by TELLOW."
        breadcrumbs={[{ label: 'My Orders' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Order Lookup */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1E1C1A]">
              Track by Order ID
            </h2>
            <p className="text-xs text-[#4A443F]">
              Enter your TELLOW Order Reference (e.g., TLW-10428)
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <input
              type="search"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Search TLW-10428..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
            />
            <Search className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <EmptyState
            icon={Package}
            title={user ? 'No orders found' : 'Sign in to view your orders'}
            description={
              user
                ? 'Orders placed with this account will appear here with any courier details provided by TELLOW.'
                : 'For privacy, order history and courier details are available only after signing in.'
            }
            actionLabel={user ? 'Shop TELLOW Pickles' : 'Sign In'}
            actionTo={user ? '/shop' : '/login'}
          />
        ) : (
          <div className="space-y-6">
            {visibleOrders.map((order) => {
              const isCancelled = order.orderStatus === 'Cancelled';
              const stepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
              const badgeClass =
                ORDER_STATUS_COLORS[order.orderStatus] ||
                'bg-stone-100 text-stone-800 border-stone-200';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden shadow-sm"
                >
                  {/* Order Header */}
                  <div className="bg-[#FAF6F0] px-5 py-4 border-b border-[#E7DEC9] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                      <div>
                        <span className="text-[#4A443F]">Order ID: </span>
                        <strong className="font-mono text-[#3B2314]">{order.id}</strong>
                      </div>
                      <div className="text-[#4A443F] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#C89B3C]" />
                        {formatDateTime(order.createdAt)}
                      </div>
                      <div className="text-[#4A443F]">
                        Payment: <strong>{order.paymentMethod}</strong>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeClass}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  {/* Tracking Stepper */}
                  <div className="p-5 sm:p-6 space-y-6">
                    {isCancelled ? (
                      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs sm:text-sm text-rose-800">
                        <XCircle className="w-5 h-5 shrink-0" />
                        <span>
                          This order was cancelled. {order.courierNote || ''}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="overflow-x-auto pb-2">
                          <div className="min-w-[540px] flex items-center justify-between relative">
                            {TRACKING_STEPS.map((step, idx) => {
                              const completed = stepIdx >= idx;
                              return (
                                <div
                                  key={step}
                                  className="flex-1 flex flex-col items-center relative z-10"
                                >
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                                      completed
                                        ? 'bg-[#3B2314] border-[#3B2314] text-[#DFBA66]'
                                        : 'bg-white border-[#E0D4BE] text-[#4A443F]/50'
                                    }`}
                                  >
                                    {completed ? (
                                      <CheckCircle2 className="w-4 h-4" />
                                    ) : (
                                      idx + 1
                                    )}
                                  </div>
                                  <span
                                    className={`mt-2 text-[11px] font-semibold text-center ${
                                      completed ? 'text-[#3B2314]' : 'text-[#4A443F]/60'
                                    }`}
                                  >
                                    {step}
                                  </span>
                                </div>
                              );
                            })}
                            <div className="absolute top-4 left-8 right-8 h-0.5 bg-[#E7DEC9] -z-0" />
                          </div>
                        </div>
                        <p className="text-[11px] text-[#4A443F]">
                          Status updates are provided by TELLOW; live courier scans are not shown here.
                        </p>
                      </div>
                    )}

                    {order.courierCompany || order.trackingNumber || order.shipmentDate ? (
                      <div className="flex items-center gap-2 text-xs text-[#4A443F] bg-[#FAF6F0] px-4 py-2.5 rounded-xl border border-[#F1E9DC]">
                        <Truck className="w-4 h-4 text-[#C89B3C] shrink-0" />
                        <div className="min-w-0 flex-1 space-y-3">
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {order.courierCompany && (
                              <span>
                                <strong>Courier:</strong> {order.courierCompany}
                              </span>
                            )}
                            {order.shipmentDate && (
                              <span>
                                <strong>Shipped:</strong> {formatDate(order.shipmentDate)}
                              </span>
                            )}
                          </div>
                          {order.trackingNumber ? (
                            <>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-[#3B2314]">AWB:</span>
                                <code className="break-all font-mono text-sm text-[#1E1C1A]">
                                  {order.trackingNumber}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => copyTrackingNumber(order)}
                                  className="inline-flex items-center gap-1 min-h-9 px-2.5 rounded-lg border border-[#E0D4BE] bg-white font-semibold text-[#3B2314] hover:bg-[#F3ECE1] cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                  {copiedOrderId === order.id ? 'Copied' : 'Copy'}
                                </button>
                              </div>
                              {order.courierCompany === 'DTDC' ? (
                                <a
                                  href="https://www.dtdc.com/track-your-shipment/"
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded-lg bg-[#3B2314] text-[#FAF6F0] font-bold hover:bg-[#5A3823]"
                                >
                                  Track Order
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  title="An online tracking portal is not configured for this courier."
                                  className="inline-flex items-center justify-center min-h-10 px-3 rounded-lg bg-stone-100 text-stone-500 font-bold cursor-not-allowed"
                                >
                                  Track Order
                                </button>
                              )}
                            </>
                          ) : (
                            <p>Tracking number will appear here when the shipment is dispatched.</p>
                          )}
                        </div>
                      </div>
                    ) : null}
                    {order.courierNote && (
                      <p className="text-xs text-[#4A443F]">
                        Dispatch note: {order.courierNote}
                      </p>
                    )}

                    {/* Items & Total */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 border-t border-[#F1E9DC]">
                      <div className="md:col-span-8 space-y-3">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <OptimizedImage
                              src={item.image}
                              alt={item.name}
                              fit="contain"
                              containerClassName="w-12 h-12 rounded-lg border border-[#E7DEC9] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-[#1E1C1A] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#4A443F]">
                                {item.weight} × {item.quantity} · {formatCurrency(item.price)} each
                              </p>
                            </div>
                            <span className="text-sm font-bold text-[#3B2314]">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-4 bg-[#FAF6F0] rounded-xl p-4 text-xs space-y-1.5 h-fit">
                        <p className="font-bold text-[#3B2314] uppercase tracking-wider">
                          Delivery Details
                        </p>
                        <p className="font-semibold text-[#1E1C1A]">
                          {order.shippingAddress?.fullName}
                        </p>
                        {formatDeliveryAddressLines(order.shippingAddress).map((line, index) => (
                          <p key={`my-order-address-${index}`} className="text-[#4A443F]">
                            {line}
                          </p>
                        ))}
                        <p className="text-[#3B2314]">
                          Phone: {order.shippingAddress?.phone || order.customerPhone}
                        </p>
                        <div className="pt-2 mt-2 border-t border-[#E0D4BE] flex justify-between text-sm font-bold text-[#3B2314]">
                          <span>Order Total</span>
                          <span>{formatCurrency(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
