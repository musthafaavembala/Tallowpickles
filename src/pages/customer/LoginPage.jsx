import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TellowLogo from '../../components/brand/TellowLogo';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';
  const { loginCustomer, sendPasswordReset } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginCustomer({ email, password });
      navigate(redirect);
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setMessage('If an account exists for this email, a password reset link has been sent.');
    } catch (err) {
      setError(err.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E7DEC9] p-7 sm:p-9 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <TellowLogo variant="light" size="sm" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#17251D] pt-2">
            {mode === 'login' ? 'Customer Sign In' : 'Reset Password'}
          </h1>
          <p className="text-xs sm:text-sm text-[#46534A]">
            {mode === 'login'
              ? 'Access your saved addresses and wishlist. New order requests are sent through WhatsApp.'
              : 'Enter your registered email to receive password reset instructions.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
            {message}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
                <Mail className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#174332]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                  }}
                  className="text-xs font-semibold text-[#A67C24] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
                <Lock className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#174332] mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
                <KeyRound className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#174332] text-[#FAF6F0] font-bold text-sm hover:bg-[#285A3F] transition-colors cursor-pointer"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setMessage('');
              }}
              className="w-full text-xs font-semibold text-[#174332] hover:underline cursor-pointer"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#F1E9DC] text-center text-xs sm:text-sm text-[#46534A]">
          New to TALLOW?{' '}
          <Link to="/register" className="font-bold text-[#174332] hover:text-[#A67C24]">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
