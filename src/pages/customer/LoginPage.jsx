import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, KeyRound, LoaderCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TellowLogo from '../../components/brand/TellowLogo';
import { getGoogleSignInErrorMessage } from '../../utils/authErrors';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';
  const {
    loginCustomer,
    sendPasswordReset,
    signInWithGoogle,
    authLoading,
    isFirebaseConfigured,
    user,
  } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(redirect, { replace: true });
    }
  }, [authLoading, navigate, redirect, user]);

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

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate(redirect);
    } catch (signInError) {
      setError(getGoogleSignInErrorMessage(signInError));
    } finally {
      setGoogleLoading(false);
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

  if (authLoading) {
    return (
      <div
        role="status"
        className="min-h-[75vh] flex items-center justify-center gap-2 px-4 text-sm font-medium text-[#174332]"
      >
        <LoaderCircle className="h-5 w-5 animate-spin" strokeWidth={1.5} />
        Restoring your TALLOW sign-in…
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-lg border border-[#E4E4DE] p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <TellowLogo variant="light" size="sm" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1B18] pt-2">
            {mode === 'login' ? 'Customer Sign In' : 'Reset Password'}
          </h1>
          <p className="text-xs sm:text-sm text-[#636159]">
            {mode === 'login'
              ? 'Access your saved addresses and wishlist. New order requests are sent through WhatsApp.'
              : 'Enter your registered email to receive password reset instructions.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
            {message}
          </div>
        )}

        {mode === 'login' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={!isFirebaseConfigured || loading || googleLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md border border-[#1C1B18] bg-white text-[#1C1B18] font-medium text-sm hover:bg-[#FAF9F5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 transition-all cursor-pointer"
            >
              {googleLoading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <span aria-hidden="true" className="font-semibold text-base">G</span>
              )}
              {googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
            </button>
            {!isFirebaseConfigured && (
              <p role="status" className="text-xs leading-relaxed text-amber-900">
                Google Sign-In is unavailable because Firebase configuration is missing.
                Configure VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN,
                VITE_FIREBASE_PROJECT_ID, and VITE_FIREBASE_APP_ID for this deployment.
              </p>
            )}
            <div className="flex items-center gap-3 text-[11px] text-[#636159]">
              <span className="h-px flex-1 bg-[#E4E4DE]" />
              <span>or sign in with email</span>
              <span className="h-px flex-1 bg-[#E4E4DE]" />
            </div>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                />
                <Mail className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#1C1B18]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                  }}
                  className="text-xs font-medium text-[#174332] hover:underline cursor-pointer"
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                />
                <Lock className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] active:scale-[0.98] disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
                />
                <KeyRound className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-md bg-[#174332] text-[#FAF9F5] font-medium text-sm hover:bg-[#113326] transition-colors cursor-pointer"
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
              className="w-full text-xs font-medium text-[#174332] hover:underline cursor-pointer"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E4E4DE] text-center text-xs sm:text-sm text-[#636159]">
          New to TALLOW?{' '}
          <Link to="/register" className="font-semibold text-[#174332] hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
