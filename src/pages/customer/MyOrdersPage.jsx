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
  LoaderCircle,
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
import { isDemoMode } from '../../lib/firebase';
import { isCatalogProduct } from '../../utils/catalog';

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
  const { user, authLoading } = useAuth();
  const { addToast } = useCart();
  const [lookupId, setLookupId] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState('');

  const ownOrders = user
    ? orders.filter(
        (order) =>
          order.userId === user.uid &&
          (!isDemoMode ||
            (Array.isArray(order.items) && order.items.every(isCatalogProduct)))
      )
    : [];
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
        subtitle="View previous website orders and any courier details recorded by TALLOW."
        breadcrumbs={[{ label: 'My Orders' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <p className="rounded-xl border border-[#E7DEC9] bg-[#FAF6F0] p-4 text-sm text-[#46534A]">
          New orders are submitted through WhatsApp and do not appear in this order history.
          TALLOW will share updates for those requests in WhatsApp.
        </p>

        {/* Order Lookup */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#17251D]">
              Track by Order ID
            </h2>
            <p className="text-xs text-[#46534A]">
              Enter an order ID shared with you by TALLOW.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <input
              type="search"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Search by order ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
            />
            <Search className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {authLoading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl border border-[#E7DEC9] bg-white p-10 text-sm font-semibold text-[#174332]"
          >
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Restoring your sign-in…
          </div>
        ) : visibleOrders.length === 0 ? (
          <EmptyState
            icon={Package}
            title={user ? 'No orders found' : 'Sign in to view your orders'}
            description={
              user
                ? 'Orders placed with this account will appear here with any courier details provided by TALLOW.'
                : 'For privacy, order history and courier details are available only after signing in.'
            }
            actionLabel={user ? 'Shop TALLOW Pickles' : 'Sign In'}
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
                        <span className="text-[#46534A]">Order ID: </span>
                        <strong className="font-mono text-[#174332]">{order.id}</strong>
                      </div>
                      <div className="text-[#46534A] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#C89B3C]" />
                        {formatDateTime(order.createdAt)}
                      </div>
                      <div className="text-[#46534A]">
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
                                        ? 'bg-[#174332] border-[#174332] text-[#DFBA66]'
                                        : 'bg-white border-[#E0D4BE] text-[#46534A]/50'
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
                                      completed ? 'text-[#174332]' : 'text-[#46534A]/60'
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
                        <p className="text-[11px] text-[#46534A]">
                          Status updates are provided by TALLOW; live courier scans are not shown here.
                        </p>
                      </div>
                    )}

                    {order.courierCompany || order.trackingNumber || order.shipmentDate ? (
                      <div className="flex items-center gap-2 text-xs text-[#46534A] bg-[#FAF6F0] px-4 py-2.5 rounded-xl border border-[#F1E9DC]">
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
                                <span className="font-semibold text-[#174332]">AWB:</span>
                                <code className="break-all font-mono text-sm text-[#17251D]">
                                  {order.trackingNumber}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => copyTrackingNumber(order)}
                                  className="inline-flex items-center gap-1 min-h-9 px-2.5 rounded-lg border border-[#E0D4BE] bg-white font-semibold text-[#174332] hover:bg-[#F3ECE1] cursor-pointer"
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
                                  className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded-lg bg-[#174332] text-[#FAF6F0] font-bold hover:bg-[#285A3F]"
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
                      <p className="text-xs text-[#46534A]">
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
                              <p className="text-sm font-bold text-[#17251D] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#46534A]">
                                {item.weight} × {item.quantity} · {formatCurrency(item.price)} each
                              </p>
                            </div>
                            <span className="text-sm font-bold text-[#174332]">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-4 bg-[#FAF6F0] rounded-xl p-4 text-xs space-y-1.5 h-fit">
                        <p className="font-bold text-[#174332] uppercase tracking-wider">
                          Delivery Details
                        </p>
                        <p className="font-semibold text-[#17251D]">
                          {order.shippingAddress?.fullName}
                        </p>
                        {formatDeliveryAddressLines(order.shippingAddress).map((line, index) => (
                          <p key={`my-order-address-${index}`} className="text-[#46534A]">
                            {line}
                          </p>
                        ))}
                        <p className="text-[#174332]">
                          Phone: {order.shippingAddress?.phone || order.customerPhone}
                        </p>
                        <div className="pt-2 mt-2 border-t border-[#E0D4BE] flex justify-between text-sm font-bold text-[#174332]">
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
