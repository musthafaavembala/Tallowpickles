import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';
import { formatDeliveryAddressLines } from '../../utils/addresses';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { state } = useLocation();
  const { orders } = useStore();

  const order = state?.order || orders.find((o) => o.id === orderId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white rounded-3xl border border-[#E7DEC9] p-8 sm:p-10 shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C24]">
            Thank You For Choosing TALLOW
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17251D] mt-2">
            Order Confirmed!
          </h1>
          <p className="text-sm text-[#46534A] mt-2">
            Order Reference:{' '}
            <strong className="text-[#174332] font-mono">{orderId}</strong>
          </p>
        </div>

        {order && (
          <div className="text-left bg-[#FAF6F0] rounded-2xl border border-[#E7DEC9] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <p className="font-bold text-[#174332] flex items-center gap-1.5 mb-1">
                  <MapPin className="w-4 h-4 text-[#C89B3C]" /> Delivery Address
                </p>
                <p className="text-[#17251D] font-medium">{order.shippingAddress?.fullName}</p>
                {formatDeliveryAddressLines(order.shippingAddress).map((line, index) => (
                  <p key={`confirmation-address-${index}`} className="text-[#46534A]">{line}</p>
                ))}
                <p className="text-[#46534A]">
                  Phone: {order.shippingAddress?.phone || order.customerPhone}
                </p>
              </div>
              <div>
                <p className="font-bold text-[#174332] flex items-center gap-1.5 mb-1">
                  <Package className="w-4 h-4 text-[#C89B3C]" /> Payment &amp; Status
                </p>
                <p className="text-[#17251D]">
                  Method: <strong>{order.paymentMethod}</strong>
                </p>
                <p className="text-[#46534A]">Status: {order.orderStatus}</p>
                <p className="text-[#174332] font-bold mt-1">
                  Total: {formatCurrency(order.totalAmount)}
                </p>
              </div>
            </div>

            <div className="border-t border-[#E0D4BE] pt-3 space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs sm:text-sm">
                  <span className="text-[#17251D]">
                    {item.name} ({item.weight}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-[#174332]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-bold hover:bg-[#285A3F] transition-colors"
          >
            <span>Track My Order</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-xl border border-[#E0D4BE] text-[#174332] text-sm font-semibold hover:bg-[#FAF6F0] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
