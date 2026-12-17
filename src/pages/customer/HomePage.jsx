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
import ProductShelf from '../../components/common/ProductShelf';
import CustomerReviewsSection from '../../components/customer/CustomerReviewsSection';
import HeroPickleJar3D from '../../components/customer/HeroPickleJar3D';
import Reveal from '../../components/common/Reveal';
import { formatCurrency } from '../../utils/formatters';

export default function HomePage() {
  const { publishedProducts, loadingProducts, settings } = useStore();
  const [introLanguage, setIntroLanguage] = useState('en');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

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

  const ribbonItems = Array.from({ length: 4 }, () => ['CHICKEN', 'BEEF', 'TOONA FISH']).flat();

  return (
    <div className="overflow-x-hidden bg-[#FAF9F5]">
      {/* 1. PRODUCT-FIRST HERO WITH FRAUNCES TAGLINE, 3D JAR & TILTED MARQUEE RIBBON */}
      <section className="relative bg-[#FAF9F5] overflow-hidden pt-7 pb-9 sm:pt-9 sm:pb-11 lg:pt-10 lg:pb-12">
        <h1 className="sr-only">TALLOW — PURE HOMEMADE · NO ARTIFICIAL</h1>

        {/* Stacked Healsugar-style Barlow Condensed Hero Headline */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-tagline font-extrabold uppercase text-[clamp(2.4rem,11vw,3.2rem)] md:text-[clamp(3.2rem,5.5vw,4.4rem)] leading-[1.05] tracking-[-0.01em] text-[#0B2A1A] flex flex-col items-center">
            <span className="whitespace-nowrap">PURE HOMEMADE</span>
            <span className="inline-block bg-[#65C500] text-[#0B2A1A] px-[12px] py-0 mt-[4px] rounded-none whitespace-nowrap">
              NO ARTIFICIAL
            </span>
          </p>
        </div>

        {/* Centered 3D Rotating Pickle Bottle */}
        <div className="max-w-lg mx-auto px-4 sm:px-6 mt-3 sm:mt-4 mb-5 sm:mb-7">
          <HeroPickleJar3D />
        </div>

        {/* Healsugar-style tilted scrolling ribbon directly below the bottle */}
        <div
          aria-hidden="true"
          className="w-[110%] -ml-[5%] -rotate-2 sm:-rotate-[2.2deg] bg-[#1C1B18] text-[#FAF9F5] py-3 sm:py-3.5 my-2 select-none overflow-hidden"
        >
          <div className="animate-marquee">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                className="flex shrink-0 items-center whitespace-nowrap font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.22em]"
              >
                {ribbonItems.map((label, idx) => (
                  <span key={`${copyIdx}-${idx}`} className="inline-flex items-center">
                    <span className="px-3.5 sm:px-5">{label}</span>
                    <span className="opacity-70">·</span>
                  </span>
                ))}
              </div>
            ))}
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
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18]">
                OUR PRODUCTS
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

      {/* 4. BRAND STORY & NUMBERED PILLARS */}
      <section
        lang={introLanguage}
        className="py-[52px] md:py-[104px] bg-[#FAF9F5] border-t border-[#E4E4DE]"
      >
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
