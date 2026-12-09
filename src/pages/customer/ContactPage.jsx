import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import PageHeader from '../../components/common/PageHeader';

export default function ContactPage() {
  const { settings } = useStore();
  const { addToast } = useCart();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order & Delivery Support',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, 'inquiries'), {
          ...form,
          createdAt: serverTimestamp(),
        });
      }
      setSubmitted(true);
      addToast('Message sent! Our team will respond shortly.');
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: 'Order & Delivery Support',
        message: '',
      });
    } catch {
      addToast('Could not submit inquiry right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="We’re Here To Help"
        title="Contact Us"
        subtitle="Questions about bulk gifting, wholesale partnerships, or an existing jar order? Reach out to the TELLOW concierge team."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#3B2314]">
              Direct Contact Channels
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1E1C1A]">Kitchen &amp; Office</p>
                  <p className="text-[#4A443F] mt-0.5">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1E1C1A]">Phone &amp; WhatsApp</p>
                  <p className="text-[#4A443F] mt-0.5">{settings.supportPhone}</p>
                  <p className="text-xs text-[#4A443F]/75">Mon – Sat, 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1E1C1A]">Customer Support Email</p>
                  <p className="text-[#4A443F] mt-0.5">{settings.supportEmail}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#3B2314] mb-5">
              Send Us a Message
            </h2>

            {submitted && (
              <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Thank you! We received your inquiry and will reply within 24 hours.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                    Topic
                  </label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                  >
                    <option>Order &amp; Delivery Support</option>
                    <option>Corporate / Festive Gifting</option>
                    <option>Wholesale &amp; Retail Partnership</option>
                    <option>Product Feedback</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we assist you today?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-sm font-bold hover:bg-[#5A3823] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
