import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone, ShieldCheck } from 'lucide-react';
import TellowLogo from '../brand/TellowLogo';
import { useStore } from '../../context/StoreContext';

const INSTAGRAM_URL = 'https://www.instagram.com/tallow_pickles?evlk=MW1neDF3ZmpjOTJ1Zg==';

export default function Footer() {
  const { settings, categories } = useStore();
  const activeCategories = categories.filter((c) => c.active !== false);
  const supportPhone = settings.supportPhone || '';
  const phoneHref = supportPhone.replace(/[^\d+]/g, '');

  return (
    <footer className="bg-[#17251D] text-[#FAF6F0] border-t border-[#C89B3C]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <TellowLogo variant="dark" showTagline size="md" />
            <p className="text-sm text-[#FAF6F0]/70 leading-relaxed max-w-xs">
              Small-batch Indian artisanal non-veg pickles slow-cooked with prime cuts,
              heirloom spices, and cold-pressed oils. Zero artificial preservatives.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#174332] border border-[#C89B3C]/30 text-xs text-[#DFBA66]">
              <ShieldCheck className="w-4 h-4" />
              <span>FSSAI Compliant · Hygienic Small Batches</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-lg font-bold text-[#DFBA66] mb-4">
              Shop Pickles
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li>
                <Link to="/shop" className="hover:text-[#DFBA66] transition-colors">
                  Shop All Pickles
                </Link>
              </li>
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#DFBA66] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/about" className="hover:text-[#DFBA66] transition-colors">
                  Our Story & Craft
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Customer Care */}
          <div>
            <h4 className="font-display text-lg font-bold text-[#DFBA66] mb-4">
              Customer Care & Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li>
                <Link to="/my-orders" className="hover:text-[#DFBA66] transition-colors">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#DFBA66] transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-refund-policy" className="hover:text-[#DFBA66] transition-colors">
                  Return & Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#DFBA66] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-[#DFBA66] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display text-lg font-bold text-[#DFBA66] mb-4">
              Contact TALLOW
            </h4>
            <ul className="space-y-3 text-sm text-[#FAF6F0]/75">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" />
                <a
                  href={`tel:${phoneHref}`}
                  className="hover:text-[#DFBA66] transition-colors"
                >
                  {supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C89B3C] shrink-0" />
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="hover:text-[#DFBA66] transition-colors"
                >
                  {settings.supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#C89B3C] shrink-0" />
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DFBA66] transition-colors"
                >
                  @tallow_pickles
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF6F0]/55">
          <p>
            © {new Date().getFullYear()} TALLOW Artisanal Foods. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-[#DFBA66] transition-colors">
              Support
            </Link>
            <a
              href="https://byqodx.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DFBA66] transition-colors"
            >
              ByqodX
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
