import { useState } from 'react';
import { Package, Search, CheckCircle2, Truck, Clock, XCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_COLORS,
} from '../../utils/formatters';

const TRACKING_STEPS = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export default function MyOrdersPage() {
  const { orders } = useStore();
  const { user } = useAuth();
  const [lookupId, setLookupId] = useState('');

  // Show user's own orders, or allow looking up a specific Order ID (e.g. TLW-10428)
  const visibleOrders = orders.filter((o) => {
    if (lookupId.trim()) {
      return o.id.toLowerCase().includes(lookupId.trim().toLowerCase());
    }
    if (user) {
      return o.userId === user.uid || o.customerEmail === user.email || o.userId === 'guest-demo';
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Order History & Tracking"
        title="My Orders"
        subtitle="Track real-time kitchen preparation, dispatch, and doorstep delivery status."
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
            title="No orders found"
            description="Once you place an order, you can track every step from kitchen packing to doorstep delivery here."
            actionLabel="Shop TELLOW Pickles"
            actionTo="/shop"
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
                    )}

                    {order.courierNote && (
                      <div className="flex items-center gap-2 text-xs text-[#4A443F] bg-[#FAF6F0] px-4 py-2.5 rounded-xl border border-[#F1E9DC]">
                        <Truck className="w-4 h-4 text-[#C89B3C] shrink-0" />
                        <span>
                          <strong>Dispatch Update:</strong> {order.courierNote}
                        </span>
                      </div>
                    )}

                    {/* Items & Total */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 border-t border-[#F1E9DC]">
                      <div className="md:col-span-8 space-y-3">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <img
                              src={item.image || '/samples/hero-pickles.jpg'}
                              alt={item.name}
                              className="w-12 h-12 rounded-lg object-cover border border-[#E7DEC9]"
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
                        <p className="text-[#4A443F]">
                          {order.shippingAddress?.line1}, {order.shippingAddress?.city} -{' '}
                          {order.shippingAddress?.pincode}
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
