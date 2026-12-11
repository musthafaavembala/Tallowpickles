import { useState } from 'react';
import { Search, Eye, X, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { sendOrderShippedNotification } from '../../services/notificationService';
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
} from '../../utils/formatters';
import { formatDeliveryAddressLines } from '../../utils/addresses';
import { COURIER_COMPANIES } from '../../utils/orderTracking';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderTracking } = useStore();
  const { addToast } = useCart();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingForm, setTrackingForm] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [savingTracking, setSavingTracking] = useState(false);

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
    setTrackingForm({
      courierCompany: order.courierCompany || '',
      trackingNumber: order.trackingNumber || '',
      shipmentDate: order.shipmentDate || '',
      orderStatus: order.orderStatus || 'Processing',
      courierNote: order.courierNote || '',
    });
    setTrackingError('');
  };

  const notifyShippedOrder = async (orderId, details) => {
    if (!details.trackingNumber) return;
    try {
      const notified = await sendOrderShippedNotification(orderId, details);
      if (notified) {
        addToast('Order-shipped notification sent.');
      }
    } catch (notificationError) {
      addToast(
        `Tracking was saved, but the shipment notification failed: ${notificationError.message}`,
        'error'
      );
    }
  };

  const handleStatusChange = async (orderId, newStatus, customNote) => {
    try {
      await updateOrderStatus(orderId, newStatus, customNote);
      if (newStatus === 'Shipped') {
        const order = orders.find((item) => item.id === orderId);
        if (order?.trackingNumber) {
          await notifyShippedOrder(orderId, order);
        }
      }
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
        setTrackingForm((prev) =>
          prev
            ? {
                ...prev,
                orderStatus: newStatus,
                courierNote: customNote !== undefined ? customNote : prev.courierNote,
              }
            : null
        );
      }
    } catch (error) {
      addToast(error.message || 'Could not update order status.', 'error');
    }
  };

  const handleSaveTracking = async () => {
    if (!selectedOrder || !trackingForm) return;
    setTrackingError('');
    setSavingTracking(true);

    const details = {
      ...trackingForm,
      courierCompany: trackingForm.courierCompany.trim(),
      trackingNumber: trackingForm.trackingNumber.trim(),
      courierNote: trackingForm.courierNote.trim(),
    };

    try {
      await updateOrderTracking(selectedOrder.id, details);
      setSelectedOrder((prev) => (prev ? { ...prev, ...details } : prev));
      setTrackingForm(details);

      if (details.orderStatus === 'Shipped') {
        await notifyShippedOrder(selectedOrder.id, details);
      }
    } catch (error) {
      setTrackingError(error.message || 'Could not save tracking details.');
    } finally {
      setSavingTracking(false);
    }
  };

  const updateTrackingField = (field, value) => {
    setTrackingForm((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#17251D]">Manage Orders</h1>
        <p className="text-sm text-[#46534A]">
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
          <Search className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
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
            <thead className="bg-[#FAF6F0] border-b border-[#E7DEC9] text-[#174332]">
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
                  <td className="p-4 font-mono font-bold text-[#174332]">{order.id}</td>
                  <td className="p-4">
                    <p className="font-semibold text-[#17251D]">{order.customerName}</p>
                    <p className="text-[11px] text-[#46534A]">
                      {order.shippingAddress?.district || order.shippingAddress?.city}
                      {order.shippingAddress?.pincode
                        ? `, ${order.shippingAddress.pincode}`
                        : ''}
                    </p>
                  </td>
                  <td className="p-4 text-xs text-[#46534A]">
                    {order.items?.length || 0} pack(s) · {order.paymentMethod}
                  </td>
                  <td className="p-4 font-bold text-[#17251D]">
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
                        <option key={st} value={st} className="bg-white text-[#17251D]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-[#46534A]">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openDetails(order)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E0D4BE] text-xs font-semibold text-[#174332] hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#46534A]">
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
                <h2 className="font-display text-2xl font-bold text-[#17251D]">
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
                <p className="font-bold text-[#174332] mb-1">Shipping Address</p>
                <p className="font-semibold">{selectedOrder.shippingAddress?.fullName}</p>
                {formatDeliveryAddressLines(selectedOrder.shippingAddress).map((line, index) => (
                  <p key={`admin-address-${index}`} className="text-[#46534A]">{line}</p>
                ))}
                <p className="text-[#174332] font-medium mt-1">
                  Phone: {selectedOrder.shippingAddress?.phone || selectedOrder.customerPhone}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#174332] mb-1">Order Summary</p>
                <p>Customer Email: {selectedOrder.customerEmail}</p>
                <p>Payment: {selectedOrder.paymentMethod}</p>
                <p className="font-bold text-[#174332] mt-1">
                  Total: {formatCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#174332]">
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
                  <span className="font-bold text-[#174332]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {trackingForm && (
              <div className="space-y-4 pt-2 border-t border-[#F1E9DC]">
                <div>
                  <h3 className="text-sm font-bold text-[#174332]">
                    Courier Tracking
                  </h3>
                  <p className="text-xs text-[#46534A] mt-1">
                    Status is updated manually; carrier scans are not synced.
                  </p>
                </div>
                {trackingError && (
                  <p
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800"
                    role="alert"
                  >
                    {trackingError}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block text-xs font-semibold text-[#174332]">
                    Courier Company
                    <select
                      value={trackingForm.courierCompany}
                      onChange={(e) => updateTrackingField('courierCompany', e.target.value)}
                      className="mt-1.5 w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                    >
                      <option value="">Select courier</option>
                      {COURIER_COMPANIES.map((company) => (
                        <option key={company} value={company}>
                          {company}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-[#174332]">
                    AWB / Tracking Number
                    <input
                      type="text"
                      value={trackingForm.trackingNumber}
                      onChange={(e) => updateTrackingField('trackingNumber', e.target.value)}
                      maxLength={100}
                      placeholder="Enter AWB or tracking number"
                      autoComplete="off"
                      className="mt-1.5 w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#174332]">
                    Shipment Date
                    <input
                      type="date"
                      value={trackingForm.shipmentDate}
                      onChange={(e) => updateTrackingField('shipmentDate', e.target.value)}
                      className="mt-1.5 w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#174332]">
                    Order Status
                    <select
                      value={trackingForm.orderStatus}
                      onChange={(e) => updateTrackingField('orderStatus', e.target.value)}
                      className="mt-1.5 w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block text-xs font-semibold text-[#174332]">
                  Dispatch Note (optional)
                  <input
                    type="text"
                    value={trackingForm.courierNote}
                    onChange={(e) => updateTrackingField('courierNote', e.target.value)}
                    maxLength={1000}
                    placeholder="Add a note visible to the customer"
                    className="mt-1.5 w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </label>
                <p className="text-xs text-[#46534A]">
                  Courier, AWB, and shipment date are required for Shipped, Out for Delivery, or Delivered.
                </p>
                <p className="text-xs text-[#46534A]">
                  Shipment notifications are sent only when a notification endpoint is configured.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveTracking}
                    disabled={savingTracking}
                    className="inline-flex items-center justify-center gap-2 min-h-11 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-bold disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {savingTracking ? 'Saving Tracking...' : 'Save Tracking Details'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
