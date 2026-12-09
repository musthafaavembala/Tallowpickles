import PageHeader from '../../components/common/PageHeader';
import { useStore } from '../../context/StoreContext';

const POLICY_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Legal & Trust',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you register or place an order on TELLOW, we collect your name, email address, phone number, and shipping address solely to fulfil your orders, provide delivery updates, and improve your shopping experience.',
      },
      {
        heading: 'Payment Data Security',
        body: 'TELLOW never collects, processes, or stores debit card, credit card, or UPI PIN details directly on our servers. All future online payments will be handled exclusively through PCI-DSS compliant payment gateways (such as Razorpay).',
      },
      {
        heading: 'Data Protection & Contact',
        body: 'Your profile and order records are secured via Firebase Authentication and strict Firestore access rules. You may request profile deletion or updates anytime via our support email.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    eyebrow: 'Legal & Compliance',
    sections: [
      {
        heading: 'Use of Website',
        body: 'By accessing TELLOW, you agree to provide accurate delivery and contact details for order processing. Product images are representative of small-batch culinary craft; natural spice oil variations may occur.',
      },
      {
        heading: 'Pricing & Availability',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless specified. Stock quantities are updated live based on small-batch production availability.',
      },
      {
        heading: 'Order Cancellations',
        body: 'Orders may be cancelled prior to dispatch from our kitchen facility. Once handed over to our courier partner, cancellations are governed by our Return and Refund Policy.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    eyebrow: 'Dispatch & Logistics',
    sections: [
      {
        heading: 'Dispatch Timeline',
        body: 'Orders are freshly packed in leak-proof, induction-sealed jars and dispatched within 24–48 business hours (Monday to Saturday).',
      },
      {
        heading: 'Shipping Rates & Free Delivery',
        body: 'Complimentary Pan-India shipping applies on orders meeting our free-shipping threshold. Standard flat-rate courier shipping applies below the threshold. Cash on Delivery (COD) is available across serviceable Indian pincodes.',
      },
      {
        heading: 'Delivery Timeframes',
        body: 'Metro cities typically receive jars within 2–4 business days; other serviceable pincodes within 4–7 business days. Track your shipment live under My Orders.',
      },
    ],
  },
  returns: {
    title: 'Return and Refund Policy',
    eyebrow: 'Customer Assurance',
    sections: [
      {
        heading: 'Perishable Food Quality Policy',
        body: 'Because TELLOW pickles are perishable, freshly prepared food products, opened jars cannot be returned for hygiene and safety reasons.',
      },
      {
        heading: 'Damaged, Leaking, or Incorrect Items',
        body: 'If your package arrives damaged, leaking, or with an incorrect item, please share an unboxing photo and your Order ID within 48 hours of delivery. We will immediately arrange a free replacement jar or full refund.',
      },
      {
        heading: 'Refund Processing',
        body: 'Approved refunds for prepaid or COD orders are processed to your original payment method or bank/UPI account within 5–7 business days.',
      },
    ],
  },
};

export default function PolicyPage({ type = 'privacy' }) {
  const { settings } = useStore();
  const content = POLICY_CONTENT[type] || POLICY_CONTENT.privacy;

  return (
    <div>
      <PageHeader
        eyebrow={content.eyebrow}
        title={content.title}
        breadcrumbs={[{ label: content.title }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl border border-[#E7DEC9] p-6 sm:p-10 space-y-8 shadow-sm">
          {content.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-[#3B2314]">
                {sec.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#4A443F] leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}

          <div className="pt-6 border-t border-[#F1E9DC] text-xs sm:text-sm text-[#4A443F]">
            Questions? Contact <strong>{settings.storeName}</strong> Support at{' '}
            <a href={`mailto:${settings.supportEmail}`} className="text-[#3B2314] font-bold underline">
              {settings.supportEmail}
            </a>{' '}
            or call {settings.supportPhone}.
          </div>
        </div>
      </div>
    </div>
  );
}
