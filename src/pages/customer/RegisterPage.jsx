import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, LoaderCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TellowLogo from '../../components/brand/TellowLogo';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerCustomer, authLoading, user } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/account', { replace: true });
    }
  }, [authLoading, navigate, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerCustomer(form);
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
            Create Your Account
          </h1>
          <p className="text-xs sm:text-sm text-[#636159]">
            Join TALLOW for faster checkout, saved addresses, and order tracking.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Arjun Menon"
                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
              />
              <User className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
              />
              <Mail className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
              Mobile Number
            </label>
            <div className="relative">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your mobile number"
                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
              />
              <Phone className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[#E4E4DE] bg-[#FAF9F5] text-sm focus:outline-none focus:border-[#174332]"
              />
              <Lock className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1B18] mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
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
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E4E4DE] text-center text-xs sm:text-sm text-[#636159]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#174332] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
