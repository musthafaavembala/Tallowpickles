import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import ScrollToTop from './components/common/ScrollToTop';
import ToastContainer from './components/common/ToastContainer';
import CustomerLayout from './components/layout/CustomerLayout';
import AdminLayout from './components/layout/AdminLayout';

import HomePage from './pages/customer/HomePage';
import ShopPage from './pages/customer/ShopPage';
import ProductDetailsPage from './pages/customer/ProductDetailsPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderConfirmationPage from './pages/customer/OrderConfirmationPage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';
import AccountPage from './pages/customer/AccountPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import AboutPage from './pages/customer/AboutPage';
import ContactPage from './pages/customer/ContactPage';
import PolicyPage from './pages/customer/PolicyPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import { isFirebaseConfigured } from './lib/firebase';

function AdminRoute({ children }) {
  const { isAdmin, authLoading, user } = useAuth();
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF6F0] text-[#174332] text-sm font-semibold">
        Verifying Administrator Access...
      </div>
    );
  }
  if (!isAdmin) {
    return <Navigate to="/admin" state={{ accessDenied: Boolean(user) }} replace />;
  }
  return children;
}

export default function App() {
  if (import.meta.env.PROD && !isFirebaseConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FAF6F0] px-4 text-center">
        <div role="alert" className="max-w-xl rounded-2xl border border-[#E7DEC9] bg-white p-8">
          <h1 className="font-display text-2xl font-bold text-[#174332]">
            TALLOW is not configured for production
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#46534A]">
            Firebase is required for live catalog, authentication, and order storage. Configure
            VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, and
            VITE_FIREBASE_APP_ID before publishing this build. Demo data and checkout are disabled
            in production.
          </p>
        </div>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <CartProvider>
        <AuthProvider>
          <StoreProvider>
            <ScrollToTop />
            <Routes>
              {/* Customer Storefront */}
              <Route element={<CustomerLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/category/:slug" element={<ShopPage />} />
                <Route
                  path="/beef-pickle"
                  element={<ShopPage forcedCategorySlug="beef-pickle" />}
                />
                <Route
                  path="/chicken-pickle"
                  element={<ShopPage forcedCategorySlug="chicken-pickle" />}
                />
                <Route
                  path="/fish-pickle"
                  element={<ShopPage forcedCategorySlug="fish-pickle" />}
                />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route
                  path="/order-confirmation/:orderId"
                  element={<OrderConfirmationPage />}
                />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route
                  path="/privacy-policy"
                  element={<PolicyPage type="privacy" />}
                />
                <Route
                  path="/terms-and-conditions"
                  element={<PolicyPage type="terms" />}
                />
                <Route
                  path="/shipping-policy"
                  element={<PolicyPage type="shipping" />}
                />
                <Route
                  path="/return-refund-policy"
                  element={<PolicyPage type="returns" />}
                />
              </Route>

              {/* Admin Login */}
              <Route path="/admin" element={<AdminLoginPage />} />

              {/* Protected Admin Dashboard */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="products/new" element={<AdminProductFormPage />} />
                <Route path="products/edit/:id" element={<AdminProductFormPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="inventory" element={<AdminInventoryPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </StoreProvider>
        </AuthProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
