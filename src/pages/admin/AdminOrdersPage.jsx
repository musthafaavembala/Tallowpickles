import { useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
} from '../../utils/formatters';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useStore();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [noteInput, setNoteInput] = useState('');

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.orderStatus === statusFilter;
    const matchSearch =
      !search.trim() ||
      o.id?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerPhone?.includes(search);
    return matchStatus && matchSearch;
  });

  const openDetails = (order) => {
    setSelectedOrder(order);
    setNoteInput(order.courierNote || '');
  };

  const handleStatusChange = async (orderId, newStatus, customNote) => {
    await updateOrderStatus(orderId, newStatus, customNote);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              orderStatus: newStatus,
              courierNote: customNote !== undefined ? customNote : prev.courierNote,
            }
          : null
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">Manage Orders</h1>
        <p className="text-sm text-[#4A443F]">
          Update fulfillment stages, courier tracking notes, and Cash on Delivery statuses.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
          />
          <Search className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm font-medium"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF6F0] border-b border-[#E7DEC9] text-[#3B2314]">
              <tr>
                <th className="p-4 font-bold">Order ID</th>
                <th className="p-4 font-bold">Customer</th>
                <th className="p-4 font-bold">Items</th>
                <th className="p-4 font-bold">Total</th>
                <th className="p-4 font-bold">Update Status</th>
                <th className="p-4 font-bold">Placed</th>
                <th className="p-4 font-bold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DC]">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4 font-mono font-bold text-[#3B2314]">{order.id}</td>
                  <td className="p-4">
                    <p className="font-semibold text-[#1E1C1A]">{order.customerName}</p>
                    <p className="text-[11px] text-[#4A443F]">
                      {order.shippingAddress?.city}, {order.shippingAddress?.pincode}
                    </p>
                  </td>
                  <td className="p-4 text-xs text-[#4A443F]">
                    {order.items?.length || 0} pack(s) · {order.paymentMethod}
                  </td>
                  <td className="p-4 font-bold text-[#1E1C1A]">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                        ORDER_STATUS_COLORS[order.orderStatus] || ''
                      }`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-white text-[#1E1C1A]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-[#4A443F]">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openDetails(order)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E0D4BE] text-xs font-semibold text-[#3B2314] hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#4A443F]">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-3xl border border-[#E7DEC9] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F1E9DC] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#A67C24]">
                  Order Details
                </p>
                <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">
                  {selectedOrder.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl hover:bg-[#FAF6F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm bg-[#FAF6F0] p-4 rounded-2xl">
              <div>
                <p className="font-bold text-[#3B2314] mb-1">Shipping Address</p>
                <p className="font-semibold">{selectedOrder.shippingAddress?.fullName}</p>
                <p className="text-[#4A443F]">{selectedOrder.shippingAddress?.line1}</p>
                <p className="text-[#4A443F]">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                  — {selectedOrder.shippingAddress?.pincode}
                </p>
                <p className="text-[#3B2314] font-medium mt-1">
                  Phone: {selectedOrder.customerPhone}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#3B2314] mb-1">Order Summary</p>
                <p>Customer Email: {selectedOrder.customerEmail}</p>
                <p>Payment: {selectedOrder.paymentMethod}</p>
                <p className="font-bold text-[#3B2314] mt-1">
                  Total: {formatCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3B2314]">
                Ordered Jars
              </p>
              {selectedOrder.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#F1E9DC] text-sm"
                >
                  <span>
                    <strong>{item.name}</strong> ({item.weight}) × {item.quantity}
                  </span>
                  <span className="font-bold text-[#3B2314]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F1E9DC]">
              <label className="block text-xs font-bold text-[#3B2314]">
                Courier / Dispatch Note (visible to customer on My Orders)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="e.g., Dispatched via BlueDart AWB #8942012"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={selectedOrder.orderStatus}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder.id, e.target.value, noteInput)
                  }
                  className="px-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-white text-sm font-semibold"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(selectedOrder.id, selectedOrder.orderStatus, noteInput)
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-xs font-bold cursor-pointer"
                >
                  Save Dispatch Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
