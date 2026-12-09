import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight, Eye } from 'lucide-react';
import TellowLogo from '../../components/brand/TellowLogo';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAdmin, isFirebaseConfigured, loginAdmin, enterAdminDemoPreview } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin({ email, password });
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPreview = () => {
    enterAdminDemoPreview();
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#1E1C1A] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#C89B3C]/40 p-7 sm:p-9 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <TellowLogo variant="light" size="sm" to={null} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3B2314] text-[#DFBA66] text-[11px] font-bold uppercase tracking-widest mt-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Portal
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">
            Authorized Admin Access
          </h1>
          <p className="text-xs text-[#4A443F]">
            Manage TELLOW products, jar pricing, stock, orders, and store configuration.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tellowpickles@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
              />
              <Mail className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
              />
              <Lock className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !isFirebaseConfigured}
            className="w-full py-3 rounded-xl bg-[#3B2314] text-[#FAF6F0] font-bold text-sm hover:bg-[#5A3823] disabled:bg-[#D6CCC0] disabled:text-[#6B6259] disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{loading ? 'Verifying...' : 'Sign In with Firebase Auth'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {!isFirebaseConfigured && (
          <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#C89B3C]/45 space-y-3">
            <p className="text-xs text-[#3B2314] leading-relaxed">
              <strong>Demo Environment Detected:</strong> Firebase credentials are not yet
              configured in <code className="px-1 py-0.5 bg-white rounded">.env</code>. No
              admin passwords are stored in code. Launch the interactive Admin Demo Preview
              to test product uploads, pricing, inventory, and order management.
            </p>
            <button
              type="button"
              onClick={handleDemoPreview}
              className="w-full py-2.5 rounded-xl bg-[#C89B3C] text-[#1E1C1A] font-bold text-xs hover:bg-[#DFBA66] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Open Admin Demo Preview
            </button>
          </div>
        )}

        <div className="pt-3 border-t border-[#F1E9DC] text-center">
          <Link to="/" className="text-xs font-semibold text-[#4A443F] hover:text-[#3B2314]">
            ← Return to TELLOW Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
