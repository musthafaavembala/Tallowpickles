import PageHeader from '../../components/common/PageHeader';
import { useStore } from '../../context/StoreContext';

const POLICY_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Legal & Trust',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you register, we collect your account details. If you place an order request, your name, phone number, and delivery address are sent to TALLOW through WhatsApp. The website does not create or store a Firebase order record. A delivery address is saved to your profile only if you explicitly choose to save it.',
      },
      {
        heading: 'Payment Data Security',
        body: 'No payment is collected on this website. If you select UPI / Google Pay, TALLOW will send a UPI ID or QR code through WhatsApp. Never share your UPI PIN with anyone.',
      },
      {
        heading: 'Data Protection & Contact',
        body: 'Your account profile and any delivery address you choose to save are protected by Firebase Authentication and Firestore access rules. New order requests are submitted through WhatsApp rather than stored as website orders. You may request profile updates via our support email.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    eyebrow: 'Legal & Compliance',
    sections: [
      {
        heading: 'Use of Website',
        body: 'By accessing TALLOW, you agree to provide accurate delivery and contact details for order processing. Product images are representative of small-batch culinary craft; natural spice oil variations may occur.',
      },
      {
        heading: 'Pricing & Availability',
        body: 'All prices are listed in Indian Rupees (INR). Product availability is confirmed by TALLOW when your WhatsApp order request is received.',
      },
      {
        heading: 'Order Cancellations',
        body: 'Contact TALLOW through WhatsApp as soon as possible if you need to cancel. Once a parcel has been handed to the courier, requests are handled under our Return and Refund Policy.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    eyebrow: 'Dispatch & Logistics',
    sections: [
      {
        heading: 'Dispatch Timeline',
        body: 'TALLOW will confirm dispatch arrangements and timing with you through WhatsApp after receiving your order request.',
      },
      {
        heading: 'Shipping Rates & Free Delivery',
        body: 'Complimentary Pan-India shipping applies on orders meeting our free-shipping threshold. Standard flat-rate courier shipping applies below the threshold. Cash on Delivery (COD) is available across serviceable Indian pincodes.',
      },
      {
        heading: 'Delivery Timeframes',
        body: 'Delivery updates and tracking details will be shared by TALLOW through WhatsApp after dispatch.',
      },
    ],
  },
  returns: {
    title: 'Return and Refund Policy',
    eyebrow: 'Customer Assurance',
    sections: [
      {
        heading: 'Perishable Food Quality Policy',
        body: 'Because TALLOW pickles are perishable, freshly prepared food products, opened jars cannot be returned for hygiene and safety reasons.',
      },
      {
        heading: 'Damaged, Leaking, or Incorrect Items',
        body: 'If your package arrives damaged, leaking, or with an incorrect item, please share an unboxing photo and your WhatsApp order conversation within 48 hours of delivery so TALLOW can review the issue.',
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
        <div className="bg-white rounded-lg border border-[#E4E4DE] p-6 sm:p-10 space-y-8">
          {content.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2 pb-6 border-b border-[#E4E4DE] last:border-b-0 last:pb-0">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1B18]">
                {sec.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#636159] leading-[1.65]">
                {sec.body}
              </p>
            </section>
          ))}

          <div className="pt-6 border-t border-[#E4E4DE] text-xs sm:text-sm text-[#636159]">
            Questions? Contact <strong>{settings.storeName}</strong> Support at{' '}
            <a href={`mailto:${settings.supportEmail}`} className="text-[#174332] font-semibold underline">
              {settings.supportEmail}
            </a>{' '}
            or call{' '}
            <a
              href={`tel:${(settings.supportPhone || '').replace(/[^\d+]/g, '')}`}
              className="text-[#174332] font-semibold underline"
            >
              {settings.supportPhone}
            </a>.
          </div>
        </div>
      </div>
    </div>
  );
}
