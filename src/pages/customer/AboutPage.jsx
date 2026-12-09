import { Link } from 'react-router-dom';
import { Award, ChefHat, Flame, HeartHandshake, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import OptimizedImage from '../../components/common/OptimizedImage';

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our Heritage & Craft"
        title="About TELLOW"
        subtitle="Authentic Taste. Premium Quality. Small-batch non-vegetarian Indian pickles made with time-honoured recipes and modern food safety."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
              The TELLOW Story
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3B2314]">
              Crafted Like Home, Sealed For the World
            </h2>
            <p className="text-sm sm:text-base text-[#4A443F] leading-relaxed">
              TELLOW began with a simple frustration: finding authentic, restaurant-clean Beef,
              Chicken, and Fish pickles that tasted genuinely homemade—without synthetic
              preservatives, excessive vinegar sharpness, or filler bones.
            </p>
            <p className="text-sm sm:text-base text-[#4A443F] leading-relaxed">
              Every jar of TELLOW is cooked in small batches using 100% hand-trimmed boneless
              cuts, cold-pressed gingelly and groundnut oils, Tellicherry black peppercorns,
              Guntur &amp; Kashmiri chillies, and fresh curry leaves. We rest each batch so the
              aromatic spice oil infuses deeply before sealing into food-grade glass jars.
            </p>
            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-sm font-bold hover:bg-[#5A3823] transition-colors"
              >
                Explore Our Pickles →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-[#E7DEC9] shadow-lg aspect-[4/3]">
              <OptimizedImage
                src="/samples/hero-pickles.jpg"
                alt="TELLOW artisanal pickle jars and whole spices"
                containerClassName="w-full h-full"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ChefHat,
              title: 'Heirloom Recipes',
              text: 'Rooted in Kerala & coastal South Indian spice traditions.',
            },
            {
              icon: ShieldCheck,
              title: 'Hygienic Kitchens',
              text: 'Temperature-controlled cooking and induction-sealed jars.',
            },
            {
              icon: Flame,
              title: 'Freshly Ground Spices',
              text: 'Whole spices roasted and ground per batch—never stale powder.',
            },
            {
              icon: HeartHandshake,
              title: 'Honest Ingredients',
              text: 'Zero MSG, zero artificial colours, zero synthetic preservatives.',
            },
          ].map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] text-[#C89B3C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#3B2314]">{val.title}</h3>
                <p className="text-sm text-[#4A443F] leading-relaxed">{val.text}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-[#3B2314] text-[#FAF6F0] rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <Award className="w-8 h-8 text-[#DFBA66] mx-auto" />
          <h3 className="font-display text-3xl font-bold">
            &ldquo;Authentic Taste. Premium Quality.&rdquo;
          </h3>
          <p className="text-sm text-[#FAF6F0]/75 max-w-xl mx-auto">
            Available in convenient 100g tasting jars, 250g everyday jars, and 500g family
            reserve jars.
          </p>
        </div>
      </div>
    </div>
  );
}
