import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  ChefHat,
  Leaf,
  Plus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OptimizedImage from '../../components/common/OptimizedImage';
import ProductShelf from '../../components/common/ProductShelf';
import CustomerReviewsSection from '../../components/customer/CustomerReviewsSection';
import Reveal from '../../components/common/Reveal';
import beefImage from '../../images/beef.jpeg';
import { formatCurrency } from '../../utils/formatters';

export default function HomePage() {
  const { publishedProducts, categories, loadingProducts, settings } = useStore();
  const [introLanguage, setIntroLanguage] = useState('en');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const activeCategories = categories.filter((c) => c.active !== false);
  const freeThreshold = Number(settings.freeShippingThreshold || 999);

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

  const pillars = [
    {
      num: '01',
      icon: ChefHat,
      title: 'Small-Batch Slow Cooking',
      desc: 'Cooked in thick cast-iron vessels in micro-batches so every spice blooms evenly.',
    },
    {
      num: '02',
      icon: Leaf,
      title: 'Cold-Pressed Oils & Whole Spices',
      desc: 'We roast Tellicherry pepper, Guntur chillies, and fenugreek fresh—zero premixes.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      title: 'Zero Artificial Preservatives',
      desc: 'Naturally preserved with pure gingelly oil, vinegar, and sun-dried spices.',
    },
    {
      num: '04',
      icon: Truck,
      title: 'Leak-Proof Express Delivery',
      desc: 'Induction-sealed glass jars cushioned in eco-safe transit boxes across India.',
    },
  ];

  const faqs = [
    {
      q: 'How do I place an order on TALLOW?',
      a: 'Select your preferred jar weight (250g or 500g), add items to your cart, enter your delivery address at checkout, and submit your prefilled order request directly through WhatsApp. No account is required to order.',
    },
    {
      q: 'Which payment options are supported?',
      a: 'Orders support Cash on Delivery (COD) and UPI / Google Pay. No payment is collected directly on the website; UPI payment details are shared by TALLOW on WhatsApp when confirming your order.',
    },
    {
      q: 'What are the shipping charges?',
      a: `Complimentary Pan-India shipping applies on orders above ${formatCurrency(freeThreshold)}. Orders below that threshold carry a flat shipping charge of ${formatCurrency(Number(settings.shippingCharge || 79))}.`,
    },
    {
      q: 'How should I store my pickle jar after opening?',
      a: 'Always use a clean, dry spoon. Keep the oil layer covering the meat or fish pieces for lasting freshness. Refrigeration is recommended after opening in humid climates.',
    },
    {
      q: 'How are customer reviews published?',
      a: 'Customers sign in with Google to submit a review. New submissions stay private until reviewed and approved by the TALLOW admin team.',
    },
  ];

  return (
    <div className="overflow-x-hidden bg-[#FAF9F5]">
      {/* 1. SPLIT EDITORIAL HERO */}
      <section className="bg-[#FAF9F5] py-12 sm:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p
                className="text-xs font-semibold uppercase tracking-[0.18em] text-[#174332] animate-fade-up"
                style={{ animationDelay: '0ms' }}
              >
                Beef · Chicken · Toona Fish Pickle
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1C1B18] animate-fade-up"
                style={{ animationDelay: '70ms' }}
              >
                Authentic Taste.{' '}
                <span className="font-serif italic font-semibold text-[#174332]">
                  Premium Quality.
                </span>
              </h1>

              <p
                className="text-base sm:text-lg text-[#636159] leading-[1.65] max-w-xl animate-fade-up"
                style={{ animationDelay: '140ms' }}
              >
                Explore the TALLOW Beef Pickle, Chicken Pickle, and Toona Fish Pickle collection.
              </p>

              <div
                className="flex flex-wrap items-center gap-3 pt-1 animate-fade-up"
                style={{ animationDelay: '210ms' }}
              >
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] transition-all"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#E4E4DE] bg-white text-[#1C1B18] font-medium text-sm hover:border-[#1C1B18] active:scale-[0.98] transition-all"
                >
                  Our Craft Story
                </Link>
              </div>

              <div
                className="flex items-center gap-8 pt-6 border-t border-[#E4E4DE] max-w-sm animate-fade-up"
                style={{ animationDelay: '260ms' }}
              >
                <div>
                  <p className="font-display text-2xl font-semibold text-[#1C1B18]">3</p>
                  <p className="text-xs text-[#636159]">Pickle Products</p>
                </div>
                <div className="h-8 w-px bg-[#E4E4DE]" aria-hidden="true" />
                <div>
                  <p className="font-display text-2xl font-semibold text-[#1C1B18]">3</p>
                  <p className="text-xs text-[#636159]">Product Categories</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <div className="relative rounded-lg overflow-hidden border border-[#E4E4DE] bg-white aspect-[4/3] lg:aspect-[5/4]">
                <OptimizedImage
                  src={beefImage}
                  alt="TALLOW Beef Pickle"
                  loading="eager"
                  containerClassName="w-full h-full"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#636159]">
                <span>Signature Trio — Beef · Chicken · Toona Fish</span>
                <Link
                  to="/shop"
                  className="font-medium text-[#174332] hover:underline"
                >
                  Explore Jars →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HAIRLINE TRUST / HIGHLIGHTS STRIP */}
      <section className="bg-white border-y border-[#E4E4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E4E4DE]">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3 py-3 lg:py-1 lg:px-6 first:lg:pl-0 last:lg:pr-0"
                >
                  <Icon className="w-4 h-4 text-[#174332] shrink-0" strokeWidth={1.5} />
                  <span className="text-xs sm:text-sm font-medium text-[#1C1B18]">
                    {item.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PRODUCT CATALOG (MOBILE 20% PEEK SLIDER / DESKTOP GRID) */}
      <section className="py-[52px] md:py-[96px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                Small-Batch Pantry
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18] mt-1.5">
                Signature Pickles
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174332] hover:underline"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </Reveal>

        <ProductShelf products={publishedProducts} loading={loadingProducts} />
      </section>

      {/* 4. CURATED CATEGORIES */}
      <section className="py-[52px] md:py-[96px] bg-white border-y border-[#E4E4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                  Curated Categories
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18] mt-1.5">
                  Explore Our Three Craft Signatures
                </h2>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174332] hover:underline"
              >
                <span>Browse Full Catalog</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeCategories.map((cat, idx) => {
              const productCount = publishedProducts.filter(
                (product) => product.category === cat.name
              ).length;
              return (
                <Reveal key={cat.id} delayMs={idx * 70}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="group rounded-lg overflow-hidden bg-[#FAF9F5] border border-[#E4E4DE] hover:border-[#C9C7BE] transition-colors flex flex-col h-full"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#EFECE6] border-b border-[#E4E4DE]">
                      <OptimizedImage
                        src={cat.image}
                        alt={cat.name}
                        containerClassName="w-full h-full"
                        className="group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    </div>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-[#1C1B18] group-hover:text-[#174332] transition-colors">
                          {cat.name}
                        </h3>
                        <span className="text-xs font-medium text-[#636159]">
                          {productCount} {productCount === 1 ? 'Product' : 'Products'}
                        </span>
                      </div>
                      {cat.description && (
                        <p className="text-sm text-[#636159] mt-2 leading-relaxed flex-1">
                          {cat.description}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-[#174332]">
                        Shop {cat.name}{' '}
                        <ArrowRight
                          className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                          strokeWidth={1.5}
                        />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BRAND STORY & NUMBERED PILLARS */}
      <section lang={introLanguage} className="py-[52px] md:py-[104px] bg-[#FAF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left: Bilingual Welcome Story */}
            <Reveal className="lg:col-span-5 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                  The TALLOW Standard
                </p>
                <button
                  type="button"
                  aria-label={introLanguage === 'en' ? 'Switch to Malayalam' : 'Switch to English'}
                  title={introLanguage === 'en' ? 'Switch to Malayalam' : 'Switch to English'}
                  onClick={() =>
                    setIntroLanguage((language) => (language === 'en' ? 'ml' : 'en'))
                  }
                  className="h-9 px-3.5 rounded-full border border-[#E4E4DE] bg-white text-[#1C1B18] font-medium text-xs transition-colors hover:border-[#174332] hover:text-[#174332] active:scale-[0.98] cursor-pointer"
                >
                  {introLanguage === 'en' ? 'മലയാളം (മ)' : 'English (EN)'}
                </button>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18]">
                {introduction.heading}
              </h2>
              <p className="text-base font-medium text-[#174332]">
                {introduction.subheading}
              </p>
              <p className="text-sm sm:text-base text-[#636159] leading-[1.7]">
                {introduction.description}
              </p>
              <p className="text-sm font-medium italic text-[#1C1B18] pt-1">
                {introduction.tagline}
              </p>
            </Reveal>

            {/* Right: Numbered Hairline List (01–04) */}
            <div className="lg:col-span-7 border-t border-[#E4E4DE]">
              {pillars.map((item, idx) => (
                <Reveal key={item.num} delayMs={idx * 60}>
                  <div className="py-6 border-b border-[#E4E4DE] flex items-start gap-5 sm:gap-7">
                    <span className="font-display text-sm font-semibold tabular-nums text-[#174332] pt-0.5 shrink-0">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1B18]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#636159] mt-1.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <CustomerReviewsSection />

      {/* 7. MINIMALIST ACCORDION FAQ */}
      <section className="py-[52px] md:py-[96px] bg-[#FAF9F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-8 sm:mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                Common Questions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18] mt-1.5">
                Frequently Asked Questions
              </h2>
            </div>
          </Reveal>

          <div className="border-t border-[#E4E4DE]">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="border-b border-[#E4E4DE]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-display text-base sm:text-lg font-medium text-[#1C1B18] group-hover:text-[#174332] transition-colors">
                      {faq.q}
                    </span>
                    <Plus
                      strokeWidth={1.5}
                      className={`w-4 h-4 text-[#1C1B18] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-45' : 'rotate-0'
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 text-sm text-[#636159] leading-[1.65] max-w-3xl">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FINAL CALLOUT */}
      <section className="py-[52px] md:py-[72px] bg-white border-t border-[#E4E4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                Freshly Packed Daily
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#1C1B18]">
                Ready to Taste Authentic TALLOW Pickles?
              </h3>
              <p className="text-sm text-[#636159]">
                Send your order request through WhatsApp and choose Cash on Delivery or UPI / Google Pay.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] transition-all shrink-0 w-fit"
            >
              Shop All Pickles →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
