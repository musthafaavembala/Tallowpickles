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
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function Header() {
  const navigate = useNavigate();
  const { cartCount, addToast } = useCart();
  const { user, profile, wishlist, isAdmin, logout, authLoading } = useAuth();
  const { categories } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const catRef = useRef(null);
  const accountRef = useRef(null);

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

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors relative py-1 ${
      isActive
        ? 'text-[#174332] font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-[#C89B3C]'
        : 'text-[#46534A] hover:text-[#174332]'
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Main Navigation */}
      <div className="bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E7DEC9] shadow-[0_4px_20px_-10px_rgba(59,35,20,0.08)]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Menu Button + Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-[#174332] hover:bg-[#EFE7DA] transition-colors cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
            <TellowLogo variant="light" size="md" />
          </div>

          {/* Center: Desktop Nav Links */}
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
                className="inline-flex items-center gap-1 text-sm font-medium text-[#46534A] hover:text-[#174332] py-1 cursor-pointer"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    catDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 top-full mt-3 w-64 bg-white rounded-2xl border border-[#E7DEC9] shadow-xl p-2 z-50 animate-fade-up">
                  {activeCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setCatDropdownOpen(false)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#17251D] hover:bg-[#FAF6F0] hover:text-[#174332] transition-colors"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[11px] text-[#C89B3C] font-semibold">Explore</span>
                    </Link>
                  ))}
                  <div className="border-t border-[#F1E9DC] mt-1 pt-1">
                    <Link
                      to="/shop"
                      onClick={() => setCatDropdownOpen(false)}
                      className="block px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-[#174332] hover:bg-[#FAF6F0]"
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
          <div className="flex items-center gap-0 sm:gap-2.5 shrink-0">
            {/* Desktop expandable / quick search */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden xl:flex items-center relative w-56"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search beef, chicken, Toona Fish Pickle..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E0D4BE] rounded-xl text-[#17251D] placeholder:text-[#46534A]/50 focus:outline-none focus:border-[#C89B3C]"
              />
              <Search className="w-4 h-4 text-[#285A3F]/70 absolute left-3 pointer-events-none" />
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              className="xl:hidden max-[374px]:hidden p-2 rounded-xl text-[#174332] hover:bg-[#EFE7DA] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-xl text-[#174332] hover:bg-[#EFE7DA] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C89B3C] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative p-2 rounded-xl text-[#174332] hover:bg-[#EFE7DA] transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#174332] text-[#DFBA66] text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Customer Auth / Account */}
            {authLoading ? (
              <span
                role="status"
                aria-label="Restoring your sign-in"
                className="inline-flex p-2 text-[#174332]"
              >
                <LoaderCircle className="h-5 w-5 animate-spin" />
              </span>
            ) : user ? (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-white border border-[#E0D4BE] hover:border-[#C89B3C] text-xs sm:text-sm font-medium text-[#174332] transition-colors cursor-pointer"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full border border-[#E0D4BE] object-cover"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#174332] text-[#DFBA66] flex items-center justify-center text-xs font-bold">
                      {(profile?.name || user.displayName || user.email || 'T')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[96px] truncate">
                    {profile?.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60 hidden sm:inline" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-[#E7DEC9] shadow-xl p-2 z-50 animate-fade-up">
                    <div className="px-3 py-2 border-b border-[#F1E9DC] mb-1">
                      <p className="text-xs font-semibold text-[#17251D] truncate">
                        {profile?.name || user.displayName || 'Customer'}
                      </p>
                      <p className="text-[11px] text-[#46534A]/75 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17251D] hover:bg-[#FAF6F0]"
                    >
                      <User className="w-4 h-4 text-[#C89B3C]" />
                      My Account
                    </Link>
                    <Link
                      to="/my-orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17251D] hover:bg-[#FAF6F0]"
                    >
                      <Package className="w-4 h-4 text-[#C89B3C]" />
                      My Orders
                    </Link>
                    <Link
                      to="/#customer-reviews"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17251D] hover:bg-[#FAF6F0]"
                    >
                      <MessageSquareText className="w-4 h-4 text-[#C89B3C]" />
                      Customer Reviews
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#174332] hover:bg-[#FAF6F0]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#C89B3C]" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-700 hover:bg-rose-50 mt-1 cursor-pointer disabled:opacity-60"
                    >
                      {loggingOut ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="w-4 h-4" />
                      )}
                      {loggingOut ? 'Signing Out…' : 'Sign Out'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-2 sm:px-3.5 py-2 rounded-xl bg-[#174332] text-[#FAF6F0] hover:bg-[#285A3F] text-xs sm:text-sm font-semibold transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Search Bar (Mobile & Tablet/Laptop) */}
        {searchOpen && (
          <div className="xl:hidden border-t border-[#E7DEC9] bg-white px-4 py-3 animate-fade-up">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-2">
              <div className="relative flex-1">
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Beef Pickle, Chicken Pickle, Toona Fish Pickle..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF6F0] border border-[#E0D4BE] rounded-xl focus:outline-none focus:border-[#C89B3C]"
                />
                <Search className="w-4 h-4 text-[#285A3F]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-semibold cursor-pointer"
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
            className="fixed inset-0 bg-[#17251D]/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-[84%] max-w-sm bg-[#FAF6F0] shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-[#E7DEC9]">
              <TellowLogo variant="light" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-xl text-[#174332] hover:bg-[#EFE7DA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-6 flex-1">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pickles..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E0D4BE] rounded-xl"
                />
                <Search className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </form>

              <nav className="flex flex-col space-y-1">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  Home
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  Shop All
                </Link>
                <div className="pt-2 pb-1 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A67C24]">
                  Categories
                </div>
                {activeCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="px-5 py-2 rounded-xl text-sm font-medium text-[#46534A] hover:bg-white hover:text-[#174332]"
                  >
                    {cat.name}
                  </Link>
                ))}
                <div className="border-t border-[#E7DEC9] my-2" />
                <Link
                  to="/about"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  About TALLOW
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  Contact Us
                </Link>
                <Link
                  to="/my-orders"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  My Orders & Tracking
                </Link>
                <Link
                  to="/#customer-reviews"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-base font-medium text-[#17251D] hover:bg-white"
                >
                  Customer Reviews
                </Link>
              </nav>
            </div>

            <div className="p-5 border-t border-[#E7DEC9] bg-white space-y-2.5">
              {authLoading ? (
                <p role="status" className="py-2 text-center text-xs text-[#46534A]">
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
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#174332] font-bold text-[#DFBA66]">
                        {(profile?.name || user.displayName || 'T')[0].toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 truncate text-sm font-semibold text-[#17251D]">
                      {profile?.name || user.displayName || 'Customer'}
                    </span>
                  </div>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-center text-sm font-semibold"
                  >
                    My Account
                  </Link>
                  <Link
                    to="/#customer-reviews"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-2.5 rounded-xl border border-[#174332] text-[#174332] text-center text-sm font-semibold"
                  >
                    Customer Reviews
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex w-full items-center justify-center gap-2 py-2.5 rounded-xl border border-rose-200 text-rose-700 text-sm font-semibold disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    {loggingOut ? 'Signing Out…' : 'Sign Out'}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-center text-sm font-semibold"
                  >
                    Google Sign-In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl border border-[#174332] text-[#174332] text-center text-sm font-semibold"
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
  );
}
