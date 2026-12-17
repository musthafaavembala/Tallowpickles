import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import OptimizedImage from '../../components/common/OptimizedImage';
import { formatCurrency, formatProductDisplayName } from '../../utils/formatters';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { settings } = useStore();

  const freeThreshold = Number(settings.freeShippingThreshold || 999);
  const shippingCharge =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : Number(settings.shippingCharge || 79);
  const amountForFree = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  return (
    <div>
      <PageHeader
        eyebrow="Your Selection"
        title="Shopping Cart"
        breadcrumbs={[{ label: 'Shopping Cart' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your TALLOW cart is empty"
            description="Discover Beef, Chicken, and Tuna Fish Pickle from the TALLOW collection."
            actionLabel="Explore Pickles"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Shipping Progress */}
              <div className="bg-white rounded-lg border border-[#E4E4DE] p-4 sm:p-5">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#1C1B18] mb-2.5">
                  <Truck className="w-4 h-4 text-[#174332]" strokeWidth={1.5} />
                  {amountForFree === 0 ? (
                    <span>
                      You unlocked <strong>Complimentary Pan-India Shipping!</strong>
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatCurrency(amountForFree)}</strong> more for complimentary
                      shipping
                    </span>
                  )}
                </div>
                <div className="w-full h-[2px] bg-[#E4E4DE] overflow-hidden">
                  <div
                    className="h-full bg-[#174332] transition-[width] duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {items.map((item) => (
                <div
                  key={item.key}
                  className="bg-white rounded-lg border border-[#E4E4DE] p-4 sm:p-5 flex gap-4 sm:gap-5 items-center"
                >
                  <Link
                    to={`/product/${item.slug || item.productId}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden shrink-0 border border-[#E4E4DE] bg-[#FAF9F5]"
                  >
                    <OptimizedImage
                      src={item.image}
                      alt={formatProductDisplayName(item.name)}
                      fit="contain"
                      containerClassName="w-full h-full bg-[#FAF9F5]"
                      className="p-1.5"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#636159]">
                      {formatProductDisplayName(item.category)}
                    </p>
                    <Link
                      to={`/product/${item.slug || item.productId}`}
                      className="font-display text-lg font-semibold text-[#1C1B18] hover:text-[#174332] block truncate"
                    >
                      {formatProductDisplayName(item.name)}
                    </Link>
                    <p className="text-xs text-[#636159] mt-0.5">
                      Pack Size: <strong>{item.weight}</strong> · Unit Price:{' '}
                      {formatCurrency(item.price)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#E4E4DE] rounded-md bg-[#FAF9F5]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-2 text-[#1C1B18] hover:bg-white rounded-l-md cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="px-3 text-sm font-semibold tabular-nums text-[#1C1B18]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-[#1C1B18] hover:bg-white rounded-r-md cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-base sm:text-lg tabular-nums text-[#1C1B18]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label="Remove item"
                          className="p-2 rounded-md text-[#636159] hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-2">
                <Link
                  to="/shop"
                  className="text-sm font-medium text-[#174332] hover:underline"
                >
                  ← Continue Shopping
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg border border-[#E4E4DE] p-6 sticky top-28 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm border-b border-[#E4E4DE] pb-4">
                  <div className="flex justify-between text-[#636159]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#1C1B18] tabular-nums">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#636159]">
                    <span>Estimated Shipping</span>
                    <span className="font-semibold text-[#1C1B18] tabular-nums">
                      {shippingCharge === 0 ? (
                        <span className="text-[#174332]">FREE</span>
                      ) : (
                        formatCurrency(shippingCharge)
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline">
                  <span className="text-base font-semibold text-[#1C1B18]">Total</span>
                  <span className="text-2xl font-semibold tabular-nums text-[#1C1B18]">
                    {formatCurrency(subtotal + shippingCharge)}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="w-full py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>

                <p className="text-[11px] text-center text-[#636159]">
                  Choose COD or UPI in checkout and send your order through WhatsApp
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
