import { useState, useEffect } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({
        ...form,
        shippingCharge: Number(form.shippingCharge) || 0,
        freeShippingThreshold: Number(form.freeShippingThreshold) || 0,
        codFee: Number(form.codFee) || 0,
        lowStockThreshold: Number(form.lowStockThreshold) || 10,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">Store Settings</h1>
        <p className="text-sm text-[#4A443F]">
          Configure shipping rates, Cash on Delivery, contact details, and storefront banner.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#3B2314]">
            Brand &amp; Support Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={form.supportEmail || ''}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Support Phone
              </label>
              <input
                type="text"
                value={form.supportPhone || ''}
                onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1">
              Business Address
            </label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1">
              Top Announcement Banner Text
            </label>
            <input
              type="text"
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#3B2314]">
            Shipping, COD &amp; Stock Alerts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Standard Shipping Charge (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.shippingCharge ?? 79}
                onChange={(e) => setForm({ ...form, shippingCharge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.freeShippingThreshold ?? 999}
                onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Cash on Delivery Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.codFee ?? 0}
                onChange={(e) => setForm({ ...form, codFee: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                Low Stock Alert Threshold
              </label>
              <input
                type="number"
                min="1"
                value={form.lowStockThreshold ?? 10}
                onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.codEnabled)}
              onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#3B2314]"
            />
            <div>
              <p className="text-sm font-bold text-[#1E1C1A]">Enable Cash on Delivery (COD)</p>
              <p className="text-xs text-[#4A443F]">
                Allow customers to place COD orders across India
              </p>
            </div>
          </label>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3 text-xs text-amber-950">
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Phase 2 Payment Gateway Architecture Ready</p>
            <p className="mt-1 leading-relaxed">
              Razorpay, UPI, Debit Card, and Credit Card integration hooks are prepared in{' '}
              <code>src/services/paymentService.js</code>. Live online payment activation requires
              connecting a secure backend Cloud Function / API for Razorpay order creation &amp;
              HMAC signature verification.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-sm font-bold hover:bg-[#5A3823] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Settings...' : 'Save Store Settings'}</span>
        </button>
      </form>
    </div>
  );
}
