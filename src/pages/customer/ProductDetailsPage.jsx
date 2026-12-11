import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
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
import { getPrimaryProductImage } from '../../utils/productImages';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { publishedProducts, settings } = useStore();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const product = publishedProducts.find((p) => p.slug === id || p.id === id);

  const [selectedWeightIdx, setSelectedWeightIdx] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectionError, setSelectionError] = useState(false);

  useEffect(() => {
    setSelectedWeightIdx(null);
    setQuantity(1);
    setSelectionError(false);
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Pickle Not Found"
          description="This jar may have been unpublished or moved. Explore our currently available TALLOW collection."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const productImage = getPrimaryProductImage(product);
  const weights = Array.isArray(product.weights)
    ? product.weights.filter(
        (weight) =>
          weight?.weight &&
          Number.isSafeInteger(Number(weight.price)) &&
          Number(weight.price) > 0
      )
    : [];
  const currentWeight = selectedWeightIdx === null ? null : weights[selectedWeightIdx] || null;
  const hasConfiguredVariant = Boolean(currentWeight);
  const hasConfiguredWeights = weights.length > 0;
  const isUnavailable = product.available === false;
  const hasStockCount =
    currentWeight?.stock !== undefined &&
    currentWeight?.stock !== null &&
    currentWeight?.stock !== '';
  const isSoldOut = hasConfiguredVariant && hasStockCount && Number(currentWeight.stock) <= 0;
  const isOutOfStock = isUnavailable || isSoldOut;
  const canPurchase = hasConfiguredVariant && !isOutOfStock;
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

  const handleAddToCart = () => {
    if (!currentWeight) {
      setSelectionError(true);
      return;
    }
    if (!isOutOfStock) addToCart(product, currentWeight, quantity);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#46534A] mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#174332]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <Link to="/shop" className="hover:text-[#174332]">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <span className="text-[#174332] font-semibold">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Product Image */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-[#E7DEC9] shadow-sm">
            <OptimizedImage
              src={productImage}
              alt={product.name}
              loading="eager"
              fit="contain"
              containerClassName="w-full h-full"
              className="p-4 sm:p-6"
            />
          </div>
        </div>

        {/* Right: Product Info & Purchase */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C24]">
                {product.category}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#17251D] mt-2">
              {product.name}
            </h1>

            <p className="mt-3 text-base text-[#46534A] leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          {/* Price Block */}
          <div className="p-5 rounded-2xl bg-white border border-[#E7DEC9] space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#174332]">
                {hasConfiguredVariant ? formatCurrency(currentWeight.price) : 'Select a weight'}
              </span>
            </div>

            {/* Weight Selector */}
            <div
              className={`rounded-xl border p-4 ${
                selectionError
                  ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-200'
                  : 'border-transparent'
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#46534A] mb-2">
                Select Your Weight *
              </p>
              {hasConfiguredWeights ? (
                <div className="grid grid-cols-2 gap-2.5">
                  {weights.map((w, idx) => {
                    const active = idx === selectedWeightIdx;
                    const out =
                      w.stock !== undefined && w.stock !== null && Number(w.stock) <= 0;
                    return (
                      <button
                        key={w.weight}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedWeightIdx(idx);
                          setQuantity(1);
                          setSelectionError(false);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#174332] text-[#FAF6F0] border-[#174332] shadow-sm'
                            : 'bg-[#FAF6F0] text-[#17251D] border-[#E0D4BE] hover:border-[#C89B3C]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{w.weight}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#DFBA66]" />}
                        </div>
                        <p
                          className={`text-xs mt-0.5 ${
                            active ? 'text-[#DFBA66]' : 'text-[#46534A]'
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
              ) : (
                <p className="text-sm text-[#46534A]">Product options not configured.</p>
              )}
              {selectionError && (
                <p role="alert" className="mt-2 text-sm font-semibold text-rose-800">
                  Please select your preferred weight to continue.
                </p>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="inline-flex items-center justify-between border border-[#E0D4BE] rounded-xl bg-[#FAF6F0] px-2 h-12 sm:w-36">
                <button
                  type="button"
                  disabled={!canPurchase}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#174332] hover:bg-white rounded-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-sm text-[#17251D]">{quantity}</span>
                <button
                  type="button"
                  disabled={!canPurchase}
                  onClick={() =>
                    setQuantity((q) =>
                      hasStockCount
                        ? Math.min(Number(currentWeight.stock), q + 1)
                        : q + 1
                    )
                  }
                  aria-label="Increase quantity"
                  className="p-2 text-[#174332] hover:bg-white rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isUnavailable || isSoldOut}
                onClick={handleAddToCart}
                className="flex-1 h-12 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {!hasConfiguredWeights
                    ? 'Product options not configured'
                    : isOutOfStock
                      ? 'Currently Out of Stock'
                      : hasConfiguredVariant
                        ? `Add to Cart · ${formatCurrency(currentWeight.price * quantity)}`
                        : 'Select a Weight'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle Wishlist"
                className={`h-12 px-4 rounded-xl border transition-colors inline-flex items-center justify-center cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#174332] text-[#DFBA66] border-[#174332]'
                    : 'bg-white text-[#174332] border-[#E0D4BE] hover:border-[#C89B3C]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <p className="text-xs text-[#46534A]">
              {!hasConfiguredWeights ? (
                <span>Product details are not configured for purchase yet.</span>
              ) : isUnavailable ? (
                <span className="text-rose-700 font-semibold">
                  This product is currently unavailable.
                </span>
              ) : isSoldOut ? (
                <span className="text-rose-700 font-semibold">
                  Currently sold out in {currentWeight.weight}. Select another weight or check back soon.
                </span>
              ) : !hasConfiguredVariant ? (
                <span>Select a weight to continue. Stock availability is confirmed by TALLOW.</span>
              ) : !hasStockCount ? (
                <span>Availability is confirmed by TALLOW when your WhatsApp order is received.</span>
              ) : (
                <span>
                  Stock status:{' '}
                  <strong className="text-emerald-700">
                    {currentWeight.stock} jars available
                  </strong>
                </span>
              )}
            </p>
          </div>

          {/* Product Meta Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5">
              <Flame className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#46534A]">Spice Level</p>
                <p className="text-xs font-bold text-[#17251D]">{product.spiceLevel || 'Not specified'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#46534A]">Shelf Life</p>
                <p className="text-xs font-bold text-[#17251D]">{product.shelfLife || 'Not specified'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center gap-2.5 col-span-2 sm:col-span-1">
              <Truck className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <div>
                <p className="text-[11px] text-[#46534A]">Free Shipping</p>
                <p className="text-xs font-bold text-[#17251D]">
                  Above {formatCurrency(settings.freeShippingThreshold)}
                </p>
              </div>
            </div>
          </div>

          {/* Full Description & Ingredients */}
          <div className="space-y-5 pt-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#174332]">
                Craft &amp; Tasting Notes
              </h2>
              {product.description && (
                <p className="mt-2 text-sm text-[#46534A] leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            {ingredientsList.length > 0 && (
              <div>
                <h3 className="font-display text-xl font-bold text-[#174332] mb-2.5">
                  Pure Ingredients
                </h3>
                <div className="flex flex-wrap gap-2">
                  {ingredientsList.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E7DEC9] text-xs font-medium text-[#174332]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#F1E9DC] border border-[#E0D4BE] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#174332] shrink-0 mt-0.5" />
              <p className="text-xs text-[#46534A] leading-relaxed">
                <strong className="text-[#174332]">Storage Tip:</strong> Always use a clean,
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
          <h2 className="font-display text-3xl font-bold text-[#17251D] mb-6">
            More From {product.category}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
