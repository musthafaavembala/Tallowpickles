import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import OptimizedImage from '../common/OptimizedImage';
import { formatCurrency, formatProductDisplayName } from '../../utils/formatters';

export default function CartDrawer({ open, onClose }) {
  const { items, subtotal, updateQuantity, removeFromCart } = useCart();
  const { settings } = useStore();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const freeThreshold = Number(settings.freeShippingThreshold || 999);
  const amountForFree = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      <div
        className="fixed inset-0 bg-[#1C1B18]/45 transition-opacity duration-300"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-[#FAF9F5] border-l border-[#E4E4DE] flex flex-col z-10 transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E4E4DE] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#174332]" strokeWidth={1.5} />
            <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
              Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="p-2 rounded-full border border-[#E4E4DE] text-[#1C1B18] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-5 py-3.5 bg-white border-b border-[#E4E4DE]">
            <div className="flex items-center gap-2 text-xs text-[#1C1B18] mb-2">
              <Truck className="w-4 h-4 text-[#174332] shrink-0" strokeWidth={1.5} />
              {amountForFree === 0 ? (
                <span>
                  You unlocked <strong>Complimentary Pan-India Shipping</strong>
                </span>
              ) : (
                <span>
                  Add <strong>{formatCurrency(amountForFree)}</strong> more for complimentary shipping
                </span>
              )}
            </div>
            <div className="w-full h-[2px] bg-[#E4E4DE] overflow-hidden">
              <div
                className="h-full bg-[#174332] transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full border border-[#E4E4DE] bg-white flex items-center justify-center text-[#636159] mb-4">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <p className="font-display text-lg font-semibold text-[#1C1B18]">
                Your TALLOW cart is empty
              </p>
              <p className="text-sm text-[#636159] mt-1.5 max-w-xs">
                Discover Beef, Chicken, and Tuna Fish Pickle from the TALLOW collection.
              </p>
              <Link
                to="/shop"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium hover:bg-[#113326] transition-colors"
              >
                Explore Pickles
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-lg border border-[#E4E4DE] p-3.5 flex gap-3.5 items-center"
              >
                <Link
                  to={`/product/${item.slug || item.productId}`}
                  onClick={onClose}
                  className="w-16 h-16 rounded-md overflow-hidden shrink-0 border border-[#E4E4DE] bg-[#FAF9F5]"
                >
                  <OptimizedImage
                    src={item.image}
                    alt={formatProductDisplayName(item.name)}
                    fit="contain"
                    containerClassName="w-full h-full bg-[#FAF9F5]"
                    className="p-1"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug || item.productId}`}
                    onClick={onClose}
                    className="font-display text-sm font-semibold text-[#1C1B18] hover:text-[#174332] block truncate"
                  >
                    {formatProductDisplayName(item.name)}
                  </Link>
                  <p className="text-xs text-[#636159] mt-0.5">
                    {item.weight} · {formatCurrency(item.price)}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#E4E4DE] rounded-md bg-[#FAF9F5]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#1C1B18] hover:bg-white rounded-l-md cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums text-[#1C1B18]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#1C1B18] hover:bg-white rounded-r-md cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-[#1C1B18]">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remove item"
                        className="p-1.5 rounded-md text-[#636159] hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E4E4DE] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#636159]">Subtotal</span>
              <span className="text-xl font-semibold tabular-nums text-[#1C1B18]">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={onClose}
              className="w-full py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              to="/cart"
              onClick={onClose}
              className="w-full py-2.5 rounded-md border border-[#E4E4DE] text-[#1C1B18] font-medium text-xs hover:bg-[#FAF9F5] transition-colors flex items-center justify-center"
            >
              View Full Cart
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
