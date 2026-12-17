import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Flame } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import { formatCurrency } from '../../utils/formatters';
import { getPrimaryProductImage } from '../../utils/productImages';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const weights = Array.isArray(product.weights)
    ? product.weights.filter(
        (weight) =>
          weight?.weight &&
          Number.isSafeInteger(Number(weight.price)) &&
          Number(weight.price) > 0
      )
    : [];

  const [selectedIdx, setSelectedIdx] = useState(null);
  const [selectionError, setSelectionError] = useState(false);
  const selectedWeight = selectedIdx === null ? null : weights[selectedIdx] || null;
  const isWishlisted = wishlist.includes(product.id);
  const hasConfiguredVariant = Boolean(selectedWeight);
  const hasConfiguredWeights = weights.length > 0;
  const isUnavailable = product.available === false;
  const hasStockCount =
    selectedWeight?.stock !== undefined &&
    selectedWeight?.stock !== null &&
    selectedWeight?.stock !== '';
  const isSoldOut = hasConfiguredVariant && hasStockCount && Number(selectedWeight.stock) <= 0;
  const isOutOfStock = isUnavailable || isSoldOut;

  const handleAddToCart = () => {
    if (!selectedWeight) {
      setSelectionError(true);
      return;
    }
    if (!isOutOfStock) addToCart(product, selectedWeight, 1);
  };

  return (
    <article className="group h-full bg-white rounded-lg border border-[#E4E4DE] overflow-hidden flex flex-col transition-colors duration-200 hover:border-[#C9C7BE]">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[#FAF9F5] border-b border-[#E4E4DE]">
        <Link to={`/product/${product.slug || product.id}`} className="block w-full h-full">
          <OptimizedImage
            src={getPrimaryProductImage(product)}
            alt={product.name}
            fit="contain"
            containerClassName="w-full h-full bg-[#FAF9F5]"
            className="p-4 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.bestSeller && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide uppercase bg-white border border-[#E4E4DE] text-[#174332]">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full border flex items-center justify-center transition-all active:scale-[0.95] cursor-pointer ${
            isWishlisted
              ? 'bg-[#174332] border-[#174332] text-white'
              : 'bg-white border-[#E4E4DE] text-[#1C1B18] hover:border-[#174332] hover:text-[#174332]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.5} />
        </button>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-[#1C1B18]/85 text-[#FAF9F5] text-[11px] font-medium py-1.5 text-center tracking-wider uppercase">
            {isUnavailable ? 'Currently Unavailable' : 'Currently Sold Out'}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="text-[11px] mb-1">
          <span className="font-medium uppercase tracking-[0.14em] text-[#636159]">
            {product.category}
          </span>
        </div>

        <Link
          to={`/product/${product.slug || product.id}`}
          className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#1C1B18] group-hover:text-[#174332] transition-colors line-clamp-2 sm:line-clamp-1"
        >
          {product.name}
        </Link>

        {(product.shortDescription || product.description) && (
          <p className="text-xs sm:text-sm text-[#636159] mt-1 line-clamp-2 leading-relaxed">
            {product.shortDescription || product.description}
          </p>
        )}

        {/* Spice indicator */}
        {product.spiceLevel && (
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-[#636159]">
            <Flame className="w-3.5 h-3.5 text-[#174332]" strokeWidth={1.5} />
            <span>Spice: {product.spiceLevel}</span>
          </div>
        )}

        {/* Weight Selector */}
        {hasConfiguredWeights ? (
          <div
            className={`mt-4 rounded-md border p-3 transition-colors ${
              selectionError
                ? 'border-rose-400 bg-rose-50/70'
                : 'border-[#E4E4DE] bg-[#FAF9F5]'
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#636159] mb-2">
              Select Your Weight *
            </p>
            <div className="grid grid-cols-2 gap-2">
              {weights.map((w, idx) => {
                const active = idx === selectedIdx;
                const out =
                  w.stock !== undefined && w.stock !== null && Number(w.stock) <= 0;
                return (
                  <button
                    key={w.weight}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedIdx(idx);
                      setSelectionError(false);
                    }}
                    className={`min-h-[44px] px-2.5 py-2 rounded-md text-xs font-medium border transition-all active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-[#174332] text-[#FAF9F5] border-[#174332]'
                        : 'bg-white text-[#1C1B18] border-[#E4E4DE] hover:border-[#1C1B18]'
                    } ${out ? 'opacity-60' : ''}`}
                  >
                    <span className="block font-semibold">{w.weight}</span>
                    <span className={`block mt-0.5 ${active ? 'text-[#FAF9F5]/85' : 'text-[#636159]'}`}>
                      {formatCurrency(w.price)}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectionError && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-800">
                Please select your preferred weight to continue.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3.5 text-xs text-[#636159]">Product options not configured.</p>
        )}

        {/* Price & Action */}
        <div className="mt-auto pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-[#E4E4DE]">
          <div>
            <div className="flex items-baseline gap-2">
              {hasConfiguredVariant ? (
                <span className="text-lg font-semibold text-[#1C1B18] tabular-nums">
                  {formatCurrency(selectedWeight.price)}
                </span>
              ) : (
                <span className="text-sm font-medium text-[#636159]">Select a weight</span>
              )}
            </div>
            <p className="text-[11px] text-[#636159]">
              {!hasConfiguredWeights
                ? 'Product options not configured'
                : !hasConfiguredVariant
                  ? 'Choose a weight to continue'
                : isOutOfStock
                  ? 'Currently unavailable'
                  : hasStockCount
                    ? `${selectedWeight.stock} jars available`
                    : 'Availability confirmed when your WhatsApp order is received'}
            </p>
          </div>

          <button
            type="button"
            disabled={isUnavailable || isSoldOut}
            onClick={handleAddToCart}
            className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2.5 rounded-md text-xs sm:text-sm font-medium bg-[#174332] text-[#FAF9F5] hover:bg-[#113326] active:scale-[0.98] disabled:bg-[#E4E4DE] disabled:text-[#636159] disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
            <span>
              {!hasConfiguredWeights || isUnavailable
                ? 'Unavailable'
                : isSoldOut
                  ? 'Sold Out'
                  : hasConfiguredVariant
                    ? 'Add'
                    : 'Select Weight'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
