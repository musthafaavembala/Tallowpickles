import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Flame,
  Clock,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Check,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import OptimizedImage from '../../components/common/OptimizedImage';
import ProductCard from '../../components/common/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency } from '../../utils/formatters';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { publishedProducts, settings } = useStore();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const product = publishedProducts.find((p) => p.slug === id || p.id === id);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedWeightIdx(0);
    setQuantity(1);
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Pickle Not Found"
          description="This jar may have been unpublished or moved. Explore our currently available TELLOW collection."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/samples/hero-pickles.jpg'];
  const weights = product.weights?.length
    ? product.weights
    : [{ weight: '250g', price: 499, stock: 10 }];
  const currentWeight = weights[selectedWeightIdx] || weights[0];
  const isOutOfStock = !product.available || (Number(currentWeight.stock) || 0) <= 0;
  const isWishlisted = wishlist.includes(product.id);

  const related = publishedProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const ingredientsList = Array.isArray(product.ingredients)
    ? product.ingredients
    : String(product.ingredients || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#4A443F] mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#3B2314]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <Link to="/shop" className="hover:text-[#3B2314]">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <span className="text-[#3B2314] font-semibold">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-[#E7DEC9] shadow-sm">
            <OptimizedImage
              src={images[selectedImageIdx]}
              alt={`${product.name} view ${selectedImageIdx + 1}`}
              loading="eager"
              containerClassName="w-full h-full"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-[#3B2314] ring-2 ring-[#C89B3C]/40'
                      : 'border-[#E7DEC9] opacity-70 hover:opacity-100'
                  }`}
                >
                  <OptimizedImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    containerClassName="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Purchase */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C24]">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2314]">
                <Star className="w-4 h-4 fill-[#C89B3C] text-[#C89B3C]" />
                {Number(product.rating || 4.8).toFixed(1)}
                <span className="text-xs text-[#4A443F] font-normal">
                  ({product.reviewCount || 0} reviews)
                </span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E1C1A] mt-2">
              {product.name}
            </h1>

            <p className="mt-3 text-base text-[#4A443F] leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          {/* Price Block */}
          <div className="p-5 rounded-2xl bg-white border border-[#E7DEC9] space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#3B2314]">
                {formatCurrency(currentWeight.price)}
              </span>
              {currentWeight.compareAtPrice > currentWeight.price && (
                <>
                  <span className="text-base text-[#4A443F]/60 line-through">
                    {formatCurrency(currentWeight.compareAtPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    Save {formatCurrency(currentWeight.compareAtPrice - currentWeight.price)}
                  </span>
                </>
              )}
            </div>

            {/* Weight Selector */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A443F] mb-2">
                Select Jar Weight
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {weights.map((w, idx) => {
                  const active = idx === selectedWeightIdx;
                  const out = (Number(w.stock) || 0) <= 0;
                  return (
                    <button
                      key={w.weight}
                      type="button"
                      onClick={() => {
                        setSelectedWeightIdx(idx);
                        setQuantity(1);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#3B2314] text-[#FAF6F0] border-[#3B2314] shadow-sm'
                          : 'bg-[#FAF6F0] text-[#1E1C1A] border-[#E0D4BE] hover:border-[#C89B3C]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{w.weight}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#DFBA66]" />}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          active ? 'text-[#DFBA66]' : 'text-[#4A443F]'
                        }`}
                      >
                        {formatCurrency(w.price)}
                      </p>
                      {out && (
                        <p className="text-[10px] text-rose-400 font-semibold mt-0.5">
                          Out of Stock
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="inline-flex items-center justify-between border border-[#E0D4BE] rounded-xl bg-[#FAF6F0] px-2 h-12 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#3B2314] hover:bg-white rounded-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-sm text-[#1E1C1A]">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(currentWeight.stock || 1, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2 text-[#3B2314] hover:bg-white rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product, currentWeight, quantity)}
                className="flex-1 h-12 rounded-xl bg-[#3B2314] text-[#FAF6F0] font-bold text-sm hover:bg-[#5A3823] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {isOutOfStock
                    ? 'Currently Out of Stock'
                    : `Add to Cart · ${formatCurrency(currentWeight.price * quantity)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle Wishlist"
                className={`h-12 px-4 rounded-xl border transition-colors inline-flex items-center justify-center cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#3B2314] text-[#DFBA66] border-[#3B2314]'
                    : 'bg-white text-[#3B2314] border-[#E0D4BE] hover:border-[#C89B3C]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <p className="text-xs text-[#4A443F]">
              {isOutOfStock ? (
                <span className="text-rose-700 font-semibold">
                  Currently sold out in {currentWeight.weight}. Select another weight or check back soon.
                </span>
              ) : (
                <span>
                  Stock status:{' '}
                  <strong className="text-emerald-700">
                    {currentWeight.stock} jars available
                  </strong>{' '}
                  · Dispatches within 24–48 hours
                </span>
              )}
            </p>
          </div>

          {/* Product Meta Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5">
              <Flame className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#4A443F]">Spice Level</p>
                <p className="text-xs font-bold text-[#1E1C1A]">{product.spiceLevel || 'Medium'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#4A443F]">Shelf Life</p>
                <p className="text-xs font-bold text-[#1E1C1A]">{product.shelfLife || '6 Months'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5 col-span-2 sm:col-span-1">
              <Truck className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#4A443F]">Free Shipping</p>
                <p className="text-xs font-bold text-[#1E1C1A]">
                  Above {formatCurrency(settings.freeShippingThreshold)}
                </p>
              </div>
            </div>
          </div>

          {/* Full Description & Ingredients */}
          <div className="space-y-5 pt-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3B2314]">
                Craft &amp; Tasting Notes
              </h2>
              <p className="mt-2 text-sm text-[#4A443F] leading-relaxed">
                {product.description}
              </p>
            </div>

            {ingredientsList.length > 0 && (
              <div>
                <h3 className="font-display text-xl font-bold text-[#3B2314] mb-2.5">
                  Pure Ingredients
                </h3>
                <div className="flex flex-wrap gap-2">
                  {ingredientsList.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E7DEC9] text-xs font-medium text-[#3B2314]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#F1E9DC] border border-[#E0D4BE] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#3B2314] shrink-0 mt-0.5" />
              <p className="text-xs text-[#4A443F] leading-relaxed">
                <strong className="text-[#3B2314]">Storage Tip:</strong> Always use a clean,
                dry spoon. Keep the oil layer covering the meat/fish pieces for lasting
                freshness. Refrigeration recommended after opening in humid climates.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E7DEC9]">
          <h2 className="font-display text-3xl font-bold text-[#1E1C1A] mb-6">
            More From {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
