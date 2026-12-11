import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Tags,
  ClipboardList,
  Users,
  Boxes,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Database,
  Star,
} from 'lucide-react';
import TellowLogo from '../brand/TellowLogo';
import BackButton from '../common/BackButton';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Products', to: '/admin/products', icon: Package },
  { label: 'Add New Product', to: '/admin/products/new', icon: PlusCircle },
  { label: 'Manage Categories', to: '/admin/categories', icon: Tags },
  { label: 'Manage Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Manage Customers', to: '/admin/customers', icon: Users },
  { label: 'Customer Reviews', to: '/admin/reviews', icon: Star },
  { label: 'Manage Inventory', to: '/admin/inventory', icon: Boxes },
  { label: 'Store Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin');
  };

  const navLinkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#C89B3C] text-[#17251D] font-semibold shadow-sm'
        : 'text-[#FAF6F0]/80 hover:bg-white/10 hover:text-[#FAF6F0]'
    }`;

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#17251D] text-[#FAF6F0] w-72">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <TellowLogo variant="dark" size="sm" to="/admin/dashboard" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#FAF6F0]/70 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
          <Database className="w-4 h-4 text-[#DFBA66] shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-[#DFBA66] truncate">
              {isFirebaseConfigured ? 'Live Firebase Mode' : 'Demo Preview Mode'}
            </p>
            <p className="text-[11px] text-[#FAF6F0]/60 truncate">
              {isFirebaseConfigured ? 'Synced to Firestore' : 'In-memory session'}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin/products'}
              onClick={() => setSidebarOpen(false)}
              className={navLinkStyle}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#FAF6F0] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5EFE6]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{SidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E7DEC9] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <BackButton className="shrink-0" />
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-[#174332] hover:bg-[#FAF6F0]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#174332]">
              TALLOW Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-[#46534A]">
              {user?.email || 'Admin Session'}
            </span>
            <Link
              to="/admin/products/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#174332] text-[#FAF6F0] text-xs font-semibold hover:bg-[#285A3F] transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Product</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
