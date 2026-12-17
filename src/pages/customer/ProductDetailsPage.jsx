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
import ProductShelf from '../../components/common/ProductShelf';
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
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#636159] mb-8 flex-wrap">
        <Link to="/" className="hover:text-[#1C1B18]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
        <Link to="/shop" className="hover:text-[#1C1B18]">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
        <span className="text-[#1C1B18] font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Product Image */}
        <div className="lg:col-span-6">
          <div className="aspect-square rounded-lg overflow-hidden bg-white border border-[#E4E4DE]">
            <OptimizedImage
              src={productImage}
              alt={product.name}
              loading="eager"
              fit="contain"
              containerClassName="w-full h-full bg-white"
              className="p-6 sm:p-8"
            />
          </div>
        </div>

        {/* Right: Product Info & Purchase */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
              {product.category}
            </span>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#1C1B18] mt-2">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="mt-3 text-base text-[#636159] leading-[1.65]">
                {product.shortDescription}
              </p>
            )}
          </div>

          {/* Price Block */}
          <div className="p-5 sm:p-6 rounded-lg bg-white border border-[#E4E4DE] space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold tabular-nums text-[#1C1B18]">
                {hasConfiguredVariant ? formatCurrency(currentWeight.price) : 'Select a weight'}
              </span>
            </div>

            {/* Weight Selector */}
            <div
              className={`rounded-md border p-4 transition-colors ${
                selectionError
                  ? 'border-rose-400 bg-rose-50/70'
                  : 'border-[#E4E4DE] bg-[#FAF9F5]'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#636159] mb-2.5">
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
                        className={`p-3 rounded-md border text-left transition-all active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'bg-[#174332] text-[#FAF9F5] border-[#174332]'
                            : 'bg-white text-[#1C1B18] border-[#E4E4DE] hover:border-[#1C1B18]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">{w.weight}</span>
                          {active && <Check className="w-3.5 h-3.5" strokeWidth={1.5} />}
                        </div>
                        <p
                          className={`text-xs mt-0.5 tabular-nums ${
                            active ? 'text-[#FAF9F5]/85' : 'text-[#636159]'
                          }`}
                        >
                          {formatCurrency(w.price)}
                        </p>
                        {out && (
                          <p className="text-[10px] text-rose-500 font-medium mt-0.5">
                            Out of Stock
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#636159]">Product options not configured.</p>
              )}
              {selectionError && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-800">
                  Please select your preferred weight to continue.
                </p>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <div className="inline-flex items-center justify-between border border-[#E4E4DE] rounded-md bg-[#FAF9F5] px-2 h-12 sm:w-36">
                <button
                  type="button"
                  disabled={!canPurchase}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#1C1B18] hover:bg-white rounded cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <span className="font-semibold text-sm tabular-nums text-[#1C1B18]">{quantity}</span>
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
                  className="p-2 text-[#1C1B18] hover:bg-white rounded cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <button
                type="button"
                disabled={isUnavailable || isSoldOut}
                onClick={handleAddToCart}
                className="flex-1 h-12 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] disabled:bg-[#E4E4DE] disabled:text-[#636159] disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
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
                className={`h-12 px-4 rounded-md border transition-colors inline-flex items-center justify-center cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#174332] text-[#FAF9F5] border-[#174332]'
                    : 'bg-white text-[#1C1B18] border-[#E4E4DE] hover:border-[#1C1B18]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-xs text-[#636159]">
              {!hasConfiguredWeights ? (
                <span>Product details are not configured for purchase yet.</span>
              ) : isUnavailable ? (
                <span className="text-rose-700 font-medium">
                  This product is currently unavailable.
                </span>
              ) : isSoldOut ? (
                <span className="text-rose-700 font-medium">
                  Currently sold out in {currentWeight.weight}. Select another weight or check back soon.
                </span>
              ) : !hasConfiguredVariant ? (
                <span>Select a weight to continue. Stock availability is confirmed by TALLOW.</span>
              ) : !hasStockCount ? (
                <span>Availability is confirmed by TALLOW when your WhatsApp order is received.</span>
              ) : (
                <span>
                  Stock status:{' '}
                  <strong className="text-[#174332]">
                    {currentWeight.stock} jars available
                  </strong>
                </span>
              )}
            </p>
          </div>

          {/* Product Meta Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-md bg-white border border-[#E4E4DE] flex items-center gap-2.5">
              <Flame className="w-4 h-4 text-[#174332] shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] text-[#636159]">Spice Level</p>
                <p className="text-xs font-semibold text-[#1C1B18]">{product.spiceLevel || 'Not specified'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-md bg-white border border-[#E4E4DE] flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#174332] shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] text-[#636159]">Shelf Life</p>
                <p className="text-xs font-semibold text-[#1C1B18]">{product.shelfLife || 'Not specified'}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-md bg-white border border-[#E4E4DE] flex items-center gap-2.5 col-span-2 sm:col-span-1">
              <Truck className="w-4 h-4 text-[#174332] shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-[11px] text-[#636159]">Free Shipping</p>
                <p className="text-xs font-semibold text-[#1C1B18]">
                  Above {formatCurrency(settings.freeShippingThreshold)}
                </p>
              </div>
            </div>
          </div>

          {/* Full Description & Ingredients */}
          <div className="space-y-5 pt-2 border-t border-[#E4E4DE]">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                Craft &amp; Tasting Notes
              </h2>
              {product.description && (
                <p className="mt-2 text-sm text-[#636159] leading-[1.65]">
                  {product.description}
                </p>
              )}
            </div>

            {ingredientsList.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1C1B18] mb-2.5">
                  Pure Ingredients
                </h3>
                <div className="flex flex-wrap gap-2">
                  {ingredientsList.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E4E4DE] text-xs font-medium text-[#1C1B18]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-md bg-white border border-[#E4E4DE] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#174332] shrink-0 mt-0.5" strokeWidth={1.5} />
              <p className="text-xs text-[#636159] leading-relaxed">
                <strong className="text-[#1C1B18]">Storage Tip:</strong> Always use a clean,
                dry spoon. Keep the oil layer covering the meat/fish pieces for lasting
                freshness. Refrigeration recommended after opening in humid climates.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E4E4DE]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#1C1B18] mb-6">
            More From {product.category}
          </h2>
          <ProductShelf products={related} />
        </section>
      )}
    </div>
  );
}
