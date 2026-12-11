import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles,
  Truck,
  ChefHat,
  Leaf,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OptimizedImage from '../../components/common/OptimizedImage';
import CustomerReviewsSection from '../../components/customer/CustomerReviewsSection';
import beefImage from '../../images/beef.jpeg';

export default function HomePage() {
  const { publishedProducts, categories } = useStore();
  const [introLanguage, setIntroLanguage] = useState('en');

  const activeCategories = categories.filter((c) => c.active !== false);
  const introduction = {
    en: {
      heading: 'Welcome to TALLOW',
      subheading: 'Homemade Kerala Pickles, Made with Love.',
      description:
        'Bring home the authentic taste of Kerala with TALLOW. Our Chicken, Beef and Toona Fish Pickles are homemade with traditional Kerala spices and a passion for authentic flavours. Every jar is prepared with care to bring you the warmth, taste and goodness of homemade pickles.',
      tagline: 'Homemade with Care. Packed with Traditional Flavour.',
    },
    ml: {
      heading: 'TALLOW-ലേക്ക് സ്വാഗതം',
      subheading: 'സ്നേഹത്തോടെ തയ്യാറാക്കുന്ന നാടൻ കേരള അച്ചാറുകൾ.',
      description:
        'കേരളത്തിന്റെ തനതായ രുചി ഇനി TALLOW-ലൂടെ നിങ്ങളുടെ വീട്ടിലും. പരമ്പരാഗത കേരള മസാലകൾ ചേർത്ത് വീട്ടിൽ തന്നെ തയ്യാറാക്കുന്ന ചിക്കൻ, ബീഫ്, ടൂണ ഫിഷ് അച്ചാറുകൾ. ഓരോ കുപ്പിയും ഏറെ ശ്രദ്ധയോടെയും സ്നേഹത്തോടെയും തയ്യാറാക്കുന്നു. നാടൻ രുചിയും വീട്ടിലെ ഭക്ഷണത്തിന്റെ സ്നേഹവും ഓരോ സ്പൂണിലും ആസ്വദിക്കാം.',
      tagline: 'സ്നേഹത്തോടെ വീട്ടിൽ തയ്യാറാക്കിയത്. നാടൻ രുചിയോടെ നിറച്ചത്.',
    },
  }[introLanguage];

  return (
    <div className="overflow-x-hidden">
      {/* 1. PREMIUM HERO BANNER */}
      <section className="relative bg-[#174332] text-[#FAF6F0] overflow-hidden">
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
                Beef · Chicken · Toona Fish Pickle
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight">
                Authentic Taste.{' '}
                <span className="text-[#DFBA66] italic font-semibold">
                  Premium Quality.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#FAF6F0]/80 leading-relaxed max-w-xl">
                Explore the TALLOW Beef Pickle, Chicken Pickle, and Toona Fish Pickle collection.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#C89B3C] text-[#17251D] font-bold text-sm sm:text-base hover:bg-[#DFBA66] transition-all shadow-lg shadow-black/20"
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

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/15 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#DFBA66]">
                    3
                  </p>
                  <p className="text-xs text-[#FAF6F0]/70">Pickle Products</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#DFBA66]">
                    3
                  </p>
                  <p className="text-xs text-[#FAF6F0]/70">Product Categories</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#C89B3C]/35 shadow-2xl aspect-[4/3] lg:aspect-[5/4] bg-[#0B2B1E]">
                <OptimizedImage
                  src={beefImage}
                  alt="TALLOW Beef Pickle"
                  loading="eager"
                  containerClassName="w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17251D]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#DFBA66] font-semibold">
                      Signature Trio
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white">
                      Beef · Chicken · Toona Fish
                    </p>
                  </div>
                  <Link
                    to="/shop"
                    className="px-4 py-2 rounded-xl bg-white/95 text-[#174332] text-xs font-bold hover:bg-[#DFBA66] transition-colors shrink-0"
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
      <section
        lang={introLanguage}
        className="py-14 sm:py-16 bg-[#FAF6F0] border-b border-[#E7DEC9]"
      >
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pb-12 text-center space-y-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#174332]">
            {introduction.heading}
          </h2>
          <p className="text-base sm:text-lg font-semibold text-[#A67C24]">
            {introduction.subheading}
          </p>
          <p className="text-sm sm:text-base text-[#46534A] leading-relaxed">
            {introduction.description}
          </p>
          <p className="text-sm font-semibold italic text-[#174332]">
            {introduction.tagline}
          </p>
          <button
            type="button"
            aria-label={introLanguage === 'en' ? 'Switch to Malayalam' : 'Switch to English'}
            title={introLanguage === 'en' ? 'Switch to Malayalam' : 'Switch to English'}
            onClick={() => setIntroLanguage((language) => (language === 'en' ? 'ml' : 'en'))}
            className="absolute bottom-0 right-4 sm:right-6 h-10 w-10 rounded-full border border-[#C89B3C]/60 bg-[#174332] text-[#DFBA66] font-bold text-sm shadow-sm transition-all hover:scale-105 hover:bg-[#285A3F] hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] focus-visible:ring-offset-2"
          >
            {introLanguage === 'en' ? 'മ' : 'EN'}
          </button>
        </div>
      </section>

      {/* 3. CATEGORIES: BEEF, CHICKEN & TOONA FISH */}
      <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
              Curated Categories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#17251D] mt-1">
              Explore Our Three Craft Signatures
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174332] hover:text-[#A67C24] transition-colors"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {activeCategories.map((cat) => {
            const productCount = publishedProducts.filter(
              (product) => product.category === cat.name
            ).length;
            return (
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17251D]/65 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-5 px-3 py-1 rounded-full bg-[#FAF6F0]/95 text-[#174332] text-xs font-bold tracking-wide">
                    {productCount} {productCount === 1 ? 'Product' : 'Products'}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-display text-2xl font-bold text-[#174332] group-hover:text-[#A67C24] transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-sm text-[#46534A] mt-2 leading-relaxed flex-1">
                      {cat.description}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold uppercase tracking-wider text-[#174332]">
                    Shop {cat.name} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <CustomerReviewsSection />

      {/* 5. WHY CHOOSE TALLOW */}
      <section className="py-16 sm:py-20 bg-[#174332] text-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#DFBA66]">
              The TALLOW Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Why Discerning Food Lovers Choose TALLOW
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

      {/* 6. FINAL CALLOUT */}
      <section className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F1E9DC] border border-[#E0D4BE] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#A67C24]">
              <Flame className="w-4 h-4" /> Freshly Packed Daily
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#174332]">
              Ready to Taste Authentic TALLOW Pickles?
            </h3>
            <p className="text-sm text-[#46534A]">
              Send your order request through WhatsApp and choose Cash on Delivery or UPI / Google Pay.
            </p>
          </div>
          <Link
            to="/shop"
            className="px-7 py-3.5 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F] transition-colors shrink-0"
          >
            Shop All Pickles →
          </Link>
        </div>
      </section>
    </div>
  );
}
