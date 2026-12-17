import { Link } from 'react-router-dom';
import { Award, ChefHat, Flame, HeartHandshake, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import OptimizedImage from '../../components/common/OptimizedImage';
import Reveal from '../../components/common/Reveal';
import beefImage from '../../images/beef.jpeg';

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our Heritage & Craft"
        title="About TALLOW"
        subtitle="Authentic Taste. Premium Quality. Small-batch non-vegetarian Indian pickles made with time-honoured recipes and modern food safety."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[52px] md:py-[88px] space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
              The TALLOW Story
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18]">
              Crafted Like Home, Sealed For the World
            </h2>
            <p className="text-sm sm:text-base text-[#636159] leading-[1.65]">
              TALLOW began with a simple frustration: finding authentic, restaurant-clean Beef,
              Chicken, and Toona Fish pickles that tasted genuinely homemade—without synthetic
              preservatives, excessive vinegar sharpness, or filler bones.
            </p>
            <p className="text-sm sm:text-base text-[#636159] leading-[1.65]">
              Every jar of TALLOW is cooked in small batches using 100% hand-trimmed boneless
              cuts, cold-pressed gingelly and groundnut oils, Tellicherry black peppercorns,
              Guntur &amp; Kashmiri chillies, and fresh curry leaves. We rest each batch so the
              aromatic spice oil infuses deeply before sealing into food-grade glass jars.
            </p>
            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center px-6 py-3 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium hover:bg-[#113326] active:scale-[0.98] transition-all"
              >
                Explore Our Pickles →
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={90} className="lg:col-span-6">
            <div className="rounded-lg overflow-hidden border border-[#E4E4DE] bg-white aspect-[4/3]">
              <OptimizedImage
                src={beefImage}
                alt="TALLOW Beef Pickle"
                containerClassName="w-full h-full"
              />
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E4E4DE] bg-white">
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
                className="border-r border-b border-[#E4E4DE] p-6 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-full border border-[#E4E4DE] bg-[#FAF9F5] text-[#174332] flex items-center justify-center">
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#1C1B18]">{val.title}</h3>
                <p className="text-sm text-[#636159] leading-relaxed">{val.text}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-[#E4E4DE] rounded-lg p-8 sm:p-12 text-center space-y-3">
          <Award className="w-7 h-7 text-[#174332] mx-auto" strokeWidth={1.5} />
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1B18]">
            &ldquo;Authentic Taste. Premium Quality.&rdquo;
          </h3>
          <p className="text-sm text-[#636159] max-w-xl mx-auto">
            Explore Beef, Chicken, and Toona Fish Pickle from the TALLOW collection.
          </p>
        </div>
      </div>
    </div>
  );
}
