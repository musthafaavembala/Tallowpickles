import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone, ShieldCheck } from 'lucide-react';
import TellowLogo from '../brand/TellowLogo';
import { useStore } from '../../context/StoreContext';
import { formatProductDisplayName } from '../../utils/formatters';

const INSTAGRAM_URL = 'https://www.instagram.com/tallow_pickles?evlk=MW1neDF3ZmpjOTJ1Zg==';

export default function Footer() {
  const { settings, categories } = useStore();
  const activeCategories = categories.filter((c) => c.active !== false);
  const supportPhone = settings.supportPhone || '';
  const phoneHref = supportPhone.replace(/[^\d+]/g, '');

  return (
    <footer className="bg-[#1C1B18] text-[#FAF9F5] border-t border-[#2E2C27]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <TellowLogo variant="dark" showTagline size="md" />
            <p className="text-sm text-[#FAF9F5]/70 leading-relaxed max-w-xs">
              Small-batch Indian artisanal non-veg pickles slow-cooked with prime cuts,
              heirloom spices, and cold-pressed oils. Zero artificial preservatives.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#FAF9F5]/20 text-xs text-[#FAF9F5]/85">
              <ShieldCheck className="w-4 h-4 text-[#FAF9F5]/75" strokeWidth={1.5} />
              <span>FSSAI Compliant · Hygienic Small Batches</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#FAF9F5]/90 mb-4">
              Shop Pickles
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF9F5]/70">
              <li>
                <Link to="/shop" className="hover:text-[#FAF9F5] transition-colors">
                  Shop All Pickles
                </Link>
              </li>
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#FAF9F5] transition-colors"
                  >
                    {formatProductDisplayName(cat.name)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/about" className="hover:text-[#FAF9F5] transition-colors">
                  Our Story &amp; Craft
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Customer Care */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#FAF9F5]/90 mb-4">
              Customer Care &amp; Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF9F5]/70">
              <li>
                <Link to="/my-orders" className="hover:text-[#FAF9F5] transition-colors">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#FAF9F5] transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-refund-policy" className="hover:text-[#FAF9F5] transition-colors">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#FAF9F5] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-[#FAF9F5] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#FAF9F5]/90 mb-4">
              Contact TALLOW
            </h4>
            <ul className="space-y-3 text-sm text-[#FAF9F5]/70">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FAF9F5]/60 shrink-0" strokeWidth={1.5} />
                <a
                  href={`tel:${phoneHref}`}
                  className="hover:text-[#FAF9F5] transition-colors"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FAF9F5]/60 shrink-0" strokeWidth={1.5} />
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="hover:text-[#FAF9F5] transition-colors"
                >
                  {settings.supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#FAF9F5]/60 shrink-0" strokeWidth={1.5} />
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FAF9F5] transition-colors"
                >
                  @tallow_pickles
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF9F5]/55">
          <p>
            © {new Date().getFullYear()} TALLOW Artisanal Foods. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-[#FAF9F5] transition-colors">
              Support
            </Link>
            <a
              href="https://byqodx.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF9F5] transition-colors"
            >
              ByqodX
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
