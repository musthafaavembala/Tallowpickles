import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Flame,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  ChefHat,
  Leaf,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../../components/common/ProductCard';
import OptimizedImage from '../../components/common/OptimizedImage';

export default function HomePage() {
  const { publishedProducts, categories, reviews, settings, loadingProducts } = useStore();

  const featuredProducts = publishedProducts.filter((p) => p.featured).slice(0, 4);
  const bestSellers = publishedProducts.filter((p) => p.bestSeller).slice(0, 4);
  const activeCategories = categories.filter((c) => c.active !== false);

  return (
    <div className="overflow-x-hidden">
      {/* 1. PREMIUM HERO BANNER */}
      <section className="relative bg-[#3B2314] text-[#FAF6F0] overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, #C89B3C 0%, transparent 45%), radial-gradient(circle at 85% 80%, #DFBA66 0%, transparent 45%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#C89B3C]/40 text-xs font-semibold tracking-[0.18em] uppercase text-[#DFBA66]">
                <Sparkles className="w-3.5 h-3.5" />
                Small-Batch Indian Craft Pickles
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight">
                Authentic Taste.{' '}
                <span className="text-[#DFBA66] italic font-semibold">
                  Premium Quality.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#FAF6F0]/80 leading-relaxed max-w-xl">
                Slow-cooked in traditional kitchens with prime boneless Beef, Chicken, and
                coastal Kingfish, stone-ground spices, and cold-pressed gingelly oil. Packed
                in sealed glass jars for unmistakable heritage flavour.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#C89B3C] text-[#1E1C1A] font-bold text-sm sm:text-base hover:bg-[#DFBA66] transition-all shadow-lg shadow-black/20"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#FAF6F0]/30 text-[#FAF6F0] font-semibold text-sm sm:text-base hover:bg-white/10 transition-colors"
                >
                  Our Craft Story
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#DFBA66]">
                    100%
                  </p>
                  <p className="text-xs text-[#FAF6F0]/70">Boneless Prime Cuts</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#DFBA66]">
                    Zero
                  </p>
                  <p className="text-xs text-[#FAF6F0]/70">Artificial Preservatives</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#DFBA66]">
                    4.9 ★
                  </p>
                  <p className="text-xs text-[#FAF6F0]/70">Verified Taste Rating</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#C89B3C]/35 shadow-2xl aspect-[4/3] lg:aspect-[5/4] bg-[#2B190E]">
                <OptimizedImage
                  src="/samples/hero-pickles.jpg"
                  alt="TELLOW artisanal Indian Beef, Chicken, and Fish pickle jars"
                  loading="eager"
                  containerClassName="w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#DFBA66] font-semibold">
                      Signature Trio
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white">
                      Beef · Chicken · Coastal Fish
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    className="px-4 py-2 rounded-xl bg-white/95 text-[#3B2314] text-xs font-bold hover:bg-[#DFBA66] transition-colors shrink-0"
                  >
                    Explore Jars →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BRAND INTRODUCTION */}
      <section className="py-14 sm:py-16 bg-[#FAF6F0] border-b border-[#E7DEC9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A67C24]">
            Welcome to TELLOW
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
            Heirloom Non-Veg Pickles, Elevated for the Modern Indian Table
          </h2>
          <p className="text-sm sm:text-base text-[#4A443F] leading-relaxed">
            Born from coastal spice traditions and slow-simmered in small monitored batches,
            TELLOW brings restaurant-grade hygiene and uncompromising home-kitchen warmth to
            every jar. Whether paired with steamed matta rice, crispy parotta, or midnight
            curd rice, one spoon transforms every meal.
          </p>
        </div>
      </section>

      {/* 3. CATEGORIES: BEEF, CHICKEN & FISH */}
      <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
              Curated Categories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1C1A] mt-1">
              Explore Our Three Craft Signatures
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2314] hover:text-[#A67C24] transition-colors"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {activeCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative rounded-3xl overflow-hidden bg-white border border-[#E7DEC9] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F1E9DC] relative">
                <OptimizedImage
                  src={cat.image}
                  alt={cat.name}
                  containerClassName="w-full h-full"
                  className="group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/65 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-5 px-3 py-1 rounded-full bg-[#FAF6F0]/95 text-[#3B2314] text-xs font-bold tracking-wide">
                  {publishedProducts.filter((p) => p.category === cat.name).length} Varieties
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-display text-2xl font-bold text-[#3B2314] group-hover:text-[#A67C24] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm text-[#4A443F] mt-2 leading-relaxed flex-1">
                  {cat.description}
                </p>
                <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold uppercase tracking-wider text-[#3B2314]">
                  Shop {cat.name} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="py-14 sm:py-20 bg-white border-y border-[#E7DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
                Chef&apos;s Selection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1C1A] mt-1">
                Featured Artisanal Pickles
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2314] hover:text-[#A67C24]"
            >
              View All Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(featuredProducts.length ? featuredProducts : publishedProducts.slice(0, 4)).map(
                (product) => (
                  <ProductCard key={product.id} product={product} />
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* 5. PROMOTIONAL BANNER */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#3B2314] via-[#4D2E1B] to-[#2B190E] text-[#FAF6F0] p-8 sm:p-12 border border-[#C89B3C]/40 relative overflow-hidden shadow-xl">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C89B3C]/20 border border-[#C89B3C]/50 text-[#DFBA66] text-xs font-bold uppercase tracking-widest">
              Pan-India Dispatch
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Complimentary Shipping Above ₹{settings.freeShippingThreshold}
            </h2>
            <p className="text-sm sm:text-base text-[#FAF6F0]/80 leading-relaxed">
              Stock your pantry with 250g &amp; 500g family jars or send a taste of home to
              loved ones across India. Leak-proof double-sealed packaging guaranteed.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="px-6 py-3 rounded-xl bg-[#C89B3C] text-[#1E1C1A] font-bold text-sm hover:bg-[#DFBA66] transition-colors"
              >
                Build Your Jar Box
              </Link>
              <Link
                to="/shipping-policy"
                className="px-6 py-3 rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
              >
                Delivery Details
              </Link>
            </div>
          </div>
          <div className="hidden lg:flex items-center justify-center absolute right-10 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-[#C89B3C]/25 bg-[#C89B3C]/10">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#DFBA66]">Available In</p>
              <p className="font-display text-3xl font-bold text-white mt-1">100g · 250g</p>
              <p className="font-display text-3xl font-bold text-[#DFBA66]">500g</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BEST SELLERS */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
              Most Loved Jars
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1C1A] mt-1">
              TELLOW Best Sellers
            </h2>
          </div>
          <Link
            to="/shop?sort=bestselling"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2314] hover:text-[#A67C24]"
          >
            Shop Best Sellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(bestSellers.length ? bestSellers : publishedProducts.slice(0, 4)).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE TELLOW */}
      <section className="py-16 sm:py-20 bg-[#3B2314] text-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#DFBA66]">
              The TELLOW Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Why Discerning Food Lovers Choose TELLOW
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ChefHat,
                title: 'Small-Batch Slow Cooking',
                desc: 'Cooked in thick cast-iron vessels in micro-batches so every spice blooms evenly.',
              },
              {
                icon: Leaf,
                title: 'Cold-Pressed Oils & Whole Spices',
                desc: 'We roast Tellicherry pepper, Guntur chillies, and fenugreek fresh—zero premixes.',
              },
              {
                icon: ShieldCheck,
                title: 'Zero Artificial Preservatives',
                desc: 'Naturally preserved with pure gingelly oil, vinegar, and sun-dried spices.',
              },
              {
                icon: Truck,
                title: 'Leak-Proof Express Delivery',
                desc: 'Induction-sealed glass jars cushioned in eco-safe transit boxes across India.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-white/5 border border-[#C89B3C]/25 hover:border-[#C89B3C]/60 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#C89B3C]/20 text-[#DFBA66] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-[#FAF6F0]/75 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
            Verified Buyers
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1C1A] mt-1">
            Loved Across Indian Kitchens
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-[#E7DEC9] p-6 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C89B3C] mb-3">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#1E1C1A] leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F1E9DC] flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#3B2314]">{rev.customerName}</p>
                  <p className="text-xs text-[#4A443F]/75">{rev.location}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <Award className="w-3 h-3" /> Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FINAL CALLOUT */}
      <section className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F1E9DC] border border-[#E0D4BE] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#A67C24]">
              <Flame className="w-4 h-4" /> Freshly Packed Daily
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#3B2314]">
              Ready to Taste Authentic TELLOW Pickles?
            </h3>
            <p className="text-sm text-[#4A443F]">
              Order online with Cash on Delivery across serviceable Indian pincodes.
            </p>
          </div>
          <Link
            to="/shop"
            className="px-7 py-3.5 rounded-xl bg-[#3B2314] text-[#FAF6F0] font-bold text-sm hover:bg-[#5A3823] transition-colors shrink-0"
          >
            Shop All Pickles →
          </Link>
        </div>
      </section>
    </div>
  );
}
