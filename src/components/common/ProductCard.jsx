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
    <article className="group bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_16px_40px_-15px_rgba(59,35,20,0.16)] hover:-translate-y-0.5">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[#F5EFE6]">
        <Link to={`/product/${product.slug || product.id}`} className="block w-full h-full">
          <OptimizedImage
            src={getPrimaryProductImage(product)}
            alt={product.name}
            fit="contain"
            containerClassName="w-full h-full"
            className="p-3 group-hover:scale-105 transition-transform duration-700"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.bestSeller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-[#174332] text-[#DFBA66] shadow-sm">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-sm cursor-pointer ${
            isWishlisted
              ? 'bg-[#174332] text-[#DFBA66]'
              : 'bg-white/90 backdrop-blur-sm text-[#174332] hover:bg-[#174332] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-[#17251D]/80 backdrop-blur-sm text-[#FAF6F0] text-xs font-medium py-1.5 text-center tracking-wider uppercase">
            {isUnavailable ? 'Currently Unavailable' : 'Currently Sold Out'}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col">
        <div className="text-xs mb-1.5">
          <span className="font-semibold uppercase tracking-[0.12em] text-[#A67C24]">
            {product.category}
          </span>
        </div>

        <Link
          to={`/product/${product.slug || product.id}`}
          className="font-display text-lg sm:text-xl font-bold text-[#17251D] group-hover:text-[#174332] transition-colors line-clamp-2 sm:line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="text-xs sm:text-sm text-[#46534A] mt-1 line-clamp-2 leading-relaxed">
          {product.shortDescription || product.description}
        </p>

        {/* Spice indicator */}
        {product.spiceLevel && (
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-[#285A3F]">
            <Flame className="w-3.5 h-3.5 text-[#C89B3C]" />
            <span>Spice: {product.spiceLevel}</span>
          </div>
        )}

        {/* Weight Selector */}
        {hasConfiguredWeights ? (
          <div
            className={`mt-3.5 rounded-xl border p-3 ${
              selectionError
                ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-200'
                : 'border-[#E7DEC9] bg-[#FAF6F0]'
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#46534A] mb-2">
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
                    className={`min-h-12 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#174332] text-[#FAF6F0] border-[#174332]'
                        : 'bg-[#FAF6F0] text-[#174332] border-[#E0D4BE] hover:border-[#C89B3C]'
                    } ${out ? 'opacity-60' : ''}`}
                  >
                    <span className="block">{w.weight}</span>
                    <span className={`block mt-0.5 ${active ? 'text-[#DFBA66]' : 'text-[#46534A]'}`}>
                      {formatCurrency(w.price)}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectionError && (
              <p role="alert" className="mt-2 text-xs font-semibold text-rose-800">
                Please select your preferred weight to continue.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3.5 text-xs text-[#46534A]">Product options not configured.</p>
        )}

        {/* Price & Action */}
        <div className="mt-auto pt-3 sm:pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 border-t border-[#F1E9DC]">
          <div>
            <div className="flex items-baseline gap-2">
              {hasConfiguredVariant ? (
                <span className="text-lg sm:text-xl font-bold text-[#17251D]">
                  {formatCurrency(selectedWeight.price)}
                </span>
              ) : (
                <span className="text-sm font-semibold text-[#46534A]">Select a weight</span>
              )}
            </div>
            <p className="text-[11px] text-[#46534A]/75">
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
            className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#174332] text-[#FAF6F0] hover:bg-[#285A3F] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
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
