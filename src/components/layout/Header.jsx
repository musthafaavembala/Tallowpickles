import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Package,
  LogOut,
  ShieldCheck,
  MessageSquareText,
  LoaderCircle,
} from 'lucide-react';
import TellowLogo from '../brand/TellowLogo';
import CartDrawer from './CartDrawer';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

export default function Header() {
  const navigate = useNavigate();
  const { cartCount, addToast } = useCart();
  const { user, profile, wishlist, isAdmin, logout, authLoading } = useAuth();
  const { categories, settings } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const catRef = useRef(null);
  const accountRef = useRef(null);
  const prevCartCountRef = useRef(cartCount);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setBadgeAnimating(true);
      const timer = setTimeout(() => setBadgeAnimating(false), 340);
      prevCartCountRef.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCartCountRef.current = cartCount;
    return undefined;
  }, [cartCount]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setAccountMenuOpen(false);
    setMobileOpen(false);
    try {
      await logout();
    } catch (error) {
      addToast(error.message || 'Could not sign out. Please try again.', 'error');
    } finally {
      setLoggingOut(false);
    }
  };

  const activeCategories = categories.filter((c) => c.active !== false);
  const freeThreshold = Number(settings.freeShippingThreshold || 999);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors relative py-1 ${
      isActive
        ? 'text-[#174332] font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-[1.5px] after:bg-[#174332]'
        : 'text-[#636159] hover:text-[#1C1B18]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40">
        {/* Slim Dark Announcement Bar */}
        <div className="bg-[#1C1B18] text-[#FAF9F5] py-2 px-4 text-center text-[11px] sm:text-xs tracking-[0.04em]">
          <span>
            Complimentary Pan-India shipping above {formatCurrency(freeThreshold)} · Beef · Chicken · Toona Fish Pickle
          </span>
        </div>

        {/* Sticky Minimal Navbar */}
        <div
          className={`bg-[#FAF9F5]/95 backdrop-blur-sm transition-[border-color] duration-200 border-b ${
            scrolled ? 'border-[#E4E4DE]' : 'border-[#E4E4DE]/60'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Button + Logo */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 rounded-md text-[#1C1B18] hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <TellowLogo variant="light" size="sm" />
            </div>

            {/* Center: Concise Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/shop" className={navLinkClass}>
                Shop
              </NavLink>

              {/* Categories Dropdown */}
              <div className="relative" ref={catRef}>
                <button
                  type="button"
                  onClick={() => setCatDropdownOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#636159] hover:text-[#1C1B18] py-1 cursor-pointer"
                >
                  <span>Categories</span>
                  <ChevronDown
                    strokeWidth={1.5}
                    className={`w-4 h-4 transition-transform duration-200 ${
                      catDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {catDropdownOpen && (
                  <div className="absolute left-0 top-full mt-3 w-64 bg-white rounded-lg border border-[#E4E4DE] shadow-sm p-1.5 z-50 animate-fade-up">
                    {activeCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-[#FAF9F5] hover:text-[#174332] transition-colors"
                      >
                        <span>{cat.name}</span>
                        <span className="text-[11px] text-[#636159]">Explore</span>
                      </Link>
                    ))}
                    <div className="border-t border-[#E4E4DE] mt-1 pt-1">
                      <Link
                        to="/shop"
                        onClick={() => setCatDropdownOpen(false)}
                        className="block px-3.5 py-2 rounded-md text-xs font-semibold text-[#174332] hover:bg-[#FAF9F5]"
                      >
                        View All Pickles →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact Us
              </NavLink>
            </nav>

            {/* Right: Search, Wishlist, Cart, Account */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <form
                onSubmit={handleSearchSubmit}
                className="hidden xl:flex items-center relative w-52"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pickles..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E4E4DE] rounded-md text-[#1C1B18] placeholder:text-[#636159]/70 focus:outline-none focus:border-[#174332]"
                />
                <Search className="w-4 h-4 text-[#636159] absolute left-3 pointer-events-none" strokeWidth={1.5} />
              </form>

              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search products"
                className="xl:hidden max-[374px]:hidden p-2 rounded-md text-[#1C1B18] hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <Link
                to="/account?tab=wishlist"
                aria-label="Wishlist"
                className="relative p-2 rounded-md text-[#1C1B18] hover:bg-[#EFECE6] transition-colors"
              >
                <Heart className="w-5 h-5" strokeWidth={1.5} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#174332] text-[#FAF9F5] text-[10px] font-semibold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label="Shopping Cart"
                className="relative p-2 rounded-md text-[#1C1B18] hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span
                    className={`absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#174332] text-[#FAF9F5] text-[10px] font-semibold flex items-center justify-center ${
                      badgeAnimating ? 'animate-badge-bump' : ''
                    }`}
                  >
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Customer Auth / Account */}
              {authLoading ? (
                <span
                  role="status"
                  aria-label="Restoring your sign-in"
                  className="inline-flex p-2 text-[#174332]"
                >
                  <LoaderCircle className="h-5 w-5 animate-spin" strokeWidth={1.5} />
                </span>
              ) : user ? (
                <div className="relative" ref={accountRef}>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full bg-white border border-[#E4E4DE] hover:border-[#1C1B18] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 rounded-full border border-[#E4E4DE] object-cover"
                      />
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-[#174332] text-[#FAF9F5] flex items-center justify-center text-xs font-semibold">
                        {(profile?.name || user.displayName || user.email || 'T')[0].toUpperCase()}
                      </span>
                    )}
                    <span className="hidden sm:inline max-w-[96px] truncate">
                      {profile?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#636159] hidden sm:inline" strokeWidth={1.5} />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg border border-[#E4E4DE] shadow-sm p-1.5 z-50 animate-fade-up">
                      <div className="px-3 py-2 border-b border-[#E4E4DE] mb-1">
                        <p className="text-xs font-semibold text-[#1C1B18] truncate">
                          {profile?.name || user.displayName || 'Customer'}
                        </p>
                        <p className="text-[11px] text-[#636159] truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-[#1C1B18] hover:bg-[#FAF9F5]"
                      >
                        <User className="w-4 h-4 text-[#636159]" strokeWidth={1.5} />
                        My Account
                      </Link>
                      <Link
                        to="/my-orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-[#1C1B18] hover:bg-[#FAF9F5]"
                      >
                        <Package className="w-4 h-4 text-[#636159]" strokeWidth={1.5} />
                        My Orders
                      </Link>
                      <Link
                        to="/#customer-reviews"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-[#1C1B18] hover:bg-[#FAF9F5]"
                      >
                        <MessageSquareText className="w-4 h-4 text-[#636159]" strokeWidth={1.5} />
                        Customer Reviews
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-semibold text-[#174332] hover:bg-[#FAF9F5]"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#174332]" strokeWidth={1.5} />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-rose-700 hover:bg-rose-50 mt-1 cursor-pointer disabled:opacity-60"
                      >
                        {loggingOut ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <LogOut className="w-4 h-4" strokeWidth={1.5} />
                        )}
                        {loggingOut ? 'Signing Out…' : 'Sign Out'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1C1B18] text-[#FAF9F5] hover:bg-[#174332] active:scale-[0.98] text-xs font-medium transition-all"
                >
                  <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Expandable Search Bar (Mobile & Tablet/Laptop) */}
          {searchOpen && (
            <div className="xl:hidden border-t border-[#E4E4DE] bg-white px-4 py-3 animate-fade-up">
              <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Beef Pickle, Chicken Pickle, Toona Fish Pickle..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF9F5] border border-[#E4E4DE] rounded-md focus:outline-none focus:border-[#174332]"
                  />
                  <Search className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-sm font-medium cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-[#1C1B18]/45"
              onClick={() => setMobileOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-[84%] max-w-sm bg-[#FAF9F5] border-r border-[#E4E4DE] flex flex-col z-10 overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-[#E4E4DE] bg-white">
                <TellowLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-full border border-[#E4E4DE] text-[#1C1B18] hover:bg-[#FAF9F5]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="p-5 space-y-6 flex-1">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pickles..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E4E4DE] rounded-md"
                  />
                  <Search className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                </form>

                <nav className="flex flex-col space-y-1">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    Home
                  </Link>
                  <Link
                    to="/shop"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    Shop All
                  </Link>
                  <div className="pt-3 pb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#636159]">
                    Categories
                  </div>
                  {activeCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="px-5 py-2 rounded-md text-sm text-[#636159] hover:bg-white hover:text-[#174332]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                  <div className="border-t border-[#E4E4DE] my-2" />
                  <Link
                    to="/about"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    About TALLOW
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    Contact Us
                  </Link>
                  <Link
                    to="/my-orders"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    My Orders &amp; Tracking
                  </Link>
                  <Link
                    to="/#customer-reviews"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#1C1B18] hover:bg-white"
                  >
                    Customer Reviews
                  </Link>
                </nav>
              </div>

              <div className="p-5 border-t border-[#E4E4DE] bg-white space-y-2.5">
                {authLoading ? (
                  <p role="status" className="py-2 text-center text-xs text-[#636159]">
                    Restoring your sign-in…
                  </p>
                ) : user ? (
                  <>
                    <div className="flex items-center gap-3 pb-2">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 rounded-full object-cover border border-[#E4E4DE]"
                        />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#174332] font-semibold text-[#FAF9F5]">
                          {(profile?.name || user.displayName || 'T')[0].toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0 truncate text-sm font-semibold text-[#1C1B18]">
                        {profile?.name || user.displayName || 'Customer'}
                      </span>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-center text-sm font-medium"
                    >
                      My Account
                    </Link>
                    <Link
                      to="/#customer-reviews"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full py-2.5 rounded-md border border-[#E4E4DE] text-[#1C1B18] text-center text-sm font-medium"
                    >
                      Customer Reviews
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="inline-flex w-full items-center justify-center gap-2 py-2.5 rounded-md border border-rose-200 text-rose-700 text-sm font-medium disabled:opacity-60"
                    >
                      {loggingOut ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                      ) : (
                        <LogOut className="h-4 w-4" strokeWidth={1.5} />
                      )}
                      {loggingOut ? 'Signing Out…' : 'Sign Out'}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="py-2.5 rounded-md bg-[#174332] text-[#FAF9F5] text-center text-sm font-medium"
                    >
                      Google Sign-In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="py-2.5 rounded-md border border-[#E4E4DE] text-[#1C1B18] text-center text-sm font-medium"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </>
  );
}
