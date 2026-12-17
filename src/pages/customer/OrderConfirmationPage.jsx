import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatProductDisplayName } from '../../utils/formatters';
import { formatDeliveryAddressLines } from '../../utils/addresses';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { state } = useLocation();
  const { orders } = useStore();

  const order = state?.order || orders.find((o) => o.id === orderId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white rounded-lg border border-[#E4E4DE] p-8 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#FAF9F5] border border-[#E4E4DE] text-[#174332] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
            Thank You For Choosing TALLOW
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18] mt-2">
            Order Confirmed!
          </h1>
          <p className="text-sm text-[#636159] mt-2">
            Order Reference:{' '}
            <strong className="text-[#174332] font-mono">{orderId}</strong>
          </p>
        </div>

        {order && (
          <div className="text-left bg-[#FAF9F5] rounded-md border border-[#E4E4DE] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <p className="font-semibold text-[#1C1B18] flex items-center gap-1.5 mb-1">
                  <MapPin className="w-4 h-4 text-[#174332]" strokeWidth={1.5} /> Delivery Address
                </p>
                <p className="text-[#1C1B18] font-medium">{order.shippingAddress?.fullName}</p>
                {formatDeliveryAddressLines(order.shippingAddress).map((line, index) => (
                  <p key={`confirmation-address-${index}`} className="text-[#636159]">{line}</p>
                ))}
                <p className="text-[#636159]">
                  Phone: {order.shippingAddress?.phone || order.customerPhone}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#1C1B18] flex items-center gap-1.5 mb-1">
                  <Package className="w-4 h-4 text-[#174332]" strokeWidth={1.5} /> Payment &amp; Status
                </p>
                <p className="text-[#1C1B18]">
                  Method: <strong>{order.paymentMethod}</strong>
                </p>
                <p className="text-[#636159]">Status: {order.orderStatus}</p>
                <p className="text-[#174332] font-semibold mt-1">
                  Total: {formatCurrency(order.totalAmount)}
                </p>
              </div>
            </div>

            <div className="border-t border-[#E4E4DE] pt-3 space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs sm:text-sm">
                  <span className="text-[#1C1B18]">
                    {formatProductDisplayName(item.name)} ({item.weight}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-[#1C1B18] tabular-nums">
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium hover:bg-[#113326] transition-colors"
          >
            <span>Track My Order</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-md border border-[#E4E4DE] text-[#1C1B18] text-sm font-medium hover:bg-[#FAF9F5] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
