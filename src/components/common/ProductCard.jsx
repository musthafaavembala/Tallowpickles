import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Flame } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import { formatCurrency } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const weights = product.weights?.length
    ? product.weights
    : [{ weight: '250g', price: 499, stock: 10 }];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const selectedWeight = weights[selectedIdx] || weights[0];
  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = !product.available || (Number(selectedWeight?.stock) || 0) <= 0;

  const discountPercent =
    selectedWeight?.compareAtPrice && selectedWeight.compareAtPrice > selectedWeight.price
      ? Math.round(
          ((selectedWeight.compareAtPrice - selectedWeight.price) /
            selectedWeight.compareAtPrice) *
            100
        )
      : 0;

  return (
    <article className="group bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_16px_40px_-15px_rgba(59,35,20,0.16)] hover:-translate-y-0.5">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[#F5EFE6]">
        <Link to={`/product/${product.slug || product.id}`} className="block w-full h-full">
          <OptimizedImage
            src={product.images?.[0]}
            alt={product.name}
            containerClassName="w-full h-full"
            className="group-hover:scale-105 transition-transform duration-700"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.bestSeller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-[#3B2314] text-[#DFBA66] shadow-sm">
              Best Seller
            </span>
          )}
          {discountPercent > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C89B3C] text-white shadow-sm w-fit">
              Save {discountPercent}%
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
              ? 'bg-[#3B2314] text-[#DFBA66]'
              : 'bg-white/90 backdrop-blur-sm text-[#3B2314] hover:bg-[#3B2314] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-[#1E1C1A]/80 backdrop-blur-sm text-[#FAF6F0] text-xs font-medium py-1.5 text-center tracking-wider uppercase">
            Currently Sold Out
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
          <span className="font-semibold uppercase tracking-[0.12em] text-[#A67C24]">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[#3B2314] font-medium">
            <Star className="w-3.5 h-3.5 fill-[#C89B3C] text-[#C89B3C]" />
            {Number(product.rating || 4.8).toFixed(1)}
            {product.reviewCount ? (
              <span className="text-[#4A443F]/70">({product.reviewCount})</span>
            ) : null}
          </span>
        </div>

        <Link
          to={`/product/${product.slug || product.id}`}
          className="font-display text-xl font-bold text-[#1E1C1A] group-hover:text-[#3B2314] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="text-xs sm:text-sm text-[#4A443F] mt-1 line-clamp-2 leading-relaxed">
          {product.shortDescription || product.description}
        </p>

        {/* Spice indicator */}
        {product.spiceLevel && (
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-[#5A3823]">
            <Flame className="w-3.5 h-3.5 text-[#C89B3C]" />
            <span>Spice: {product.spiceLevel}</span>
          </div>
        )}

        {/* Weight Selector */}
        <div className="mt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {weights.map((w, idx) => {
              const active = idx === selectedIdx;
              const out = (Number(w.stock) || 0) <= 0;
              return (
                <button
                  key={w.weight}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3B2314] text-[#FAF6F0] border-[#3B2314]'
                      : 'bg-[#FAF6F0] text-[#3B2314] border-[#E0D4BE] hover:border-[#C89B3C]'
                  } ${out ? 'opacity-60' : ''}`}
                >
                  {w.weight}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F1E9DC]">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-[#1E1C1A]">
                {formatCurrency(selectedWeight?.price)}
              </span>
              {selectedWeight?.compareAtPrice > selectedWeight?.price && (
                <span className="text-xs text-[#4A443F]/60 line-through">
                  {formatCurrency(selectedWeight.compareAtPrice)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#4A443F]/75">
              {isOutOfStock
                ? 'Restocking soon'
                : selectedWeight.stock <= 10
                  ? `Only ${selectedWeight.stock} jars left`
                  : 'In Stock · Ready to ship'}
            </p>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, selectedWeight, 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#3B2314] text-[#FAF6F0] hover:bg-[#5A3823] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{isOutOfStock ? 'Sold Out' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
