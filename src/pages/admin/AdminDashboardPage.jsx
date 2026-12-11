import { Link } from 'react-router-dom';
import {
  Package,
  ClipboardList,
  Users,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  ArrowRight,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  formatCurrency,
  formatDate,
  getTotalStock,
  ORDER_STATUS_COLORS,
} from '../../utils/formatters';

export default function AdminDashboardPage() {
  const { products, orders, customers, settings } = useStore();

  const totalProducts = products.length;
  const publishedCount = products.filter((p) => p.published).length;
  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const totalSales = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  const pendingOrders = orders.filter((o) =>
    ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery'].includes(
      o.orderStatus
    )
  ).length;
  const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;

  const threshold = Number(settings.lowStockThreshold || 10);
  const lowStockProducts = products.filter((p) =>
    p.weights?.some(
      (w) =>
        w.stock !== undefined &&
        w.stock !== null &&
        w.stock !== '' &&
        Number(w.stock) <= threshold
    )
  );
  const hasUnconfiguredStock = products.some((product) =>
    product.weights?.some(
      (weight) =>
        weight.stock === undefined || weight.stock === null || weight.stock === ''
    )
  );

  const stats = [
    {
      label: 'Total Sales',
      value: formatCurrency(totalSales),
      sub: 'Excluding cancelled',
      icon: IndianRupee,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      sub: `${pendingOrders} active / pending`,
      icon: ClipboardList,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Total Products',
      value: totalProducts,
      sub: `${publishedCount} published live`,
      icon: Package,
      accent: 'bg-stone-100 text-[#174332]',
    },
    {
      label: 'Total Customers',
      value: totalCustomers,
      sub: 'Registered profiles',
      icon: Users,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders,
      sub: 'Needs fulfillment',
      icon: Clock,
      accent: 'bg-orange-50 text-orange-700',
    },
    {
      label: 'Completed Orders',
      value: completedOrders,
      sub: 'Delivered jars',
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Low Stock Products',
      value: lowStockProducts.length,
      sub: `Packs ≤ ${threshold} units`,
      icon: AlertTriangle,
      accent: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17251D]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#46534A]">
            Live operational snapshot for TALLOW Artisanal Pickles.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-semibold hover:bg-[#285A3F] transition-colors w-fit"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-[#E7DEC9] p-5 flex items-start justify-between gap-3 shadow-sm"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#46534A]">
                  {s.label}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#17251D] mt-1.5">
                  {s.value}
                </p>
                <p className="text-xs text-[#46534A]/75 mt-1">{s.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF6F0] text-[#A67C24]">
            <Star className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-[#17251D]">
              Customer Reviews
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#46534A]">
              Approve or reject submissions and verify purchases against actual WhatsApp order details.
            </p>
          </div>
        </div>
        <Link
          to="/admin/reviews"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#174332] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#285A3F]"
        >
          Manage Reviews <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E7DEC9] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#17251D]">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-[#174332] hover:text-[#A67C24] inline-flex items-center gap-1"
            >
              Manage Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#F1E9DC] text-[#46534A]">
                  <th className="pb-2.5 font-semibold">Order ID</th>
                  <th className="pb-2.5 font-semibold">Customer</th>
                  <th className="pb-2.5 font-semibold">Total</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E9DC]">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-mono font-semibold text-[#174332]">
                      {order.id}
                    </td>
                    <td className="py-3 text-[#17251D]">{order.customerName}</td>
                    <td className="py-3 font-semibold">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          ORDER_STATUS_COLORS[order.orderStatus] || ''
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-[#46534A]">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E7DEC9] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#17251D]">
              Low Stock Watchlist
            </h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-bold text-[#174332] hover:text-[#A67C24] inline-flex items-center gap-1"
            >
              Update Stock <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#46534A] py-6 text-center">
              {hasUnconfiguredStock
                ? 'Stock counts are not configured for all product packs.'
                : `All configured product packs are above ${threshold} units.`}
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => {
                const lowPacks = p.weights.filter(
                  (w) =>
                    w.stock !== undefined &&
                    w.stock !== null &&
                    w.stock !== '' &&
                    Number(w.stock) <= threshold
                );
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#17251D] truncate">{p.name}</p>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {lowPacks.map((w) => `${w.weight}: ${w.stock} left`).join(' · ')}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#46534A] shrink-0">
                      Total:{' '}
                      {getTotalStock(p) === null
                        ? 'Not configured'
                        : getTotalStock(p)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
