/**
 * TELLOW Payment Gateway Architecture (Phase 2 Integration Ready)
 *
 * IMPORTANT:
 * - Never collect or store raw debit/credit card numbers, CVV, or expiry in frontend state or Firestore.
 * - Online payments (Razorpay, UPI, Cards) must use a verified backend order creation endpoint
 *   and Razorpay Checkout SDK with HMAC signature verification on the server.
 * - Currently supports Cash on Delivery (COD) for Phase 1 order placement.
 */

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    description: 'Pay in cash or UPI to the delivery partner when your jar arrives.',
    enabled: true,
    phase2: false,
  },
  {
    id: 'razorpay',
    label: 'Razorpay Secure Checkout',
    description: 'Instant checkout via Razorpay Gateway (UPI, Netbanking, Wallets & Cards).',
    enabled: false,
    phase2: true,
  },
  {
    id: 'upi',
    label: 'UPI (GPay / PhonePe / Paytm)',
    description: 'Zero-fee instant UPI collect & QR intent.',
    enabled: false,
    phase2: true,
  },
  {
    id: 'card',
    label: 'Credit / Debit Card',
    description: 'Tokenized Visa, Mastercard & RuPay checkout hosted securely by payment gateway.',
    enabled: false,
    phase2: true,
  },
];

/**
 * Placeholder interface for Phase 2 Razorpay Order Creation & Checkout launch.
 * Will call backend Cloud Function / API endpoint to create a Razorpay order_id
 * and open the official Razorpay Checkout modal without handling card data directly.
 */
export async function initiateOnlinePaymentSession() {
  throw new Error(
    'Online payment gateway (Razorpay / UPI / Cards) is scheduled for Phase 2 integration. Please select Cash on Delivery to place your order.'
  );
}
