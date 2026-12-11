import { formatCurrency } from './formatters.js';
import { formatDeliveryAddressLines } from './addresses.js';

const PAYMENT_METHOD_LABELS = {
  cod: 'Cash on Delivery',
  upi: 'UPI – Payment Pending',
};

function cleanMessageValue(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

export function buildWhatsAppOrderMessage({
  customer,
  shippingAddress,
  items,
  shippingCharge,
  totalAmount,
  paymentMethod,
}) {
  const paymentLabel = PAYMENT_METHOD_LABELS[paymentMethod];
  if (!paymentLabel) {
    throw new Error('Select a valid payment method.');
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Add at least one product before continuing.');
  }
  if (
    !Number.isSafeInteger(shippingCharge) ||
    shippingCharge < 0 ||
    !Number.isSafeInteger(totalAmount) ||
    totalAmount < 0
  ) {
    throw new Error('The order total is invalid.');
  }

  const lines = [
    'TALLOW Order Request',
    '',
    `Customer Name: ${cleanMessageValue(customer.fullName)}`,
    `Phone Number: ${cleanMessageValue(customer.phone)}`,
    'Full Delivery Address:',
    ...formatDeliveryAddressLines(shippingAddress).map(cleanMessageValue),
    `PIN Code: ${cleanMessageValue(shippingAddress.pincode)}`,
    '',
    'Products:',
  ];

  for (const item of items) {
    if (
      !item.name ||
      !item.weight ||
      !Number.isSafeInteger(item.price) ||
      item.price <= 0 ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new Error('A product in your cart has invalid order details.');
    }
    lines.push(
      `${cleanMessageValue(item.name)} — ${cleanMessageValue(item.weight)}`,
      `Quantity: ${item.quantity}`,
      `Product Price: ${formatCurrency(item.price)} per jar`,
      `Line Total: ${formatCurrency(item.price * item.quantity)}`
    );
  }

  lines.push(
    '',
    `Subtotal: ${formatCurrency(items.reduce((sum, item) => sum + item.price * item.quantity, 0))}`,
    `Shipping Charge: ${shippingCharge === 0 ? 'FREE' : formatCurrency(shippingCharge)}`,
    `Total Amount: ${formatCurrency(totalAmount)}`,
    `Payment Method: ${paymentLabel}`
  );

  if (paymentMethod === 'cod') {
    lines.push('Pay when your order is delivered.', 'Courier delivery will be arranged by TALLOW through DTDC.');
  } else {
    lines.push('No payment is collected on this website.', 'TALLOW will share the UPI ID or QR code through WhatsApp.');
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl({ whatsappNumber, ...order }) {
  const phone = String(whatsappNumber || '').replace(/\D/g, '');
  if (!/^\d{8,15}$/.test(phone)) {
    throw new Error('The store WhatsApp number is not configured correctly.');
  }
  const message = buildWhatsAppOrderMessage(order);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
