import assert from 'node:assert/strict';
import test from 'node:test';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from './whatsappOrder.js';
import { PRODUCT_VARIANTS } from './productVariants.js';

const shippingAddress = {
  fullName: 'Customer Name',
  phone: '9845011223',
  houseBuilding: 'House 12',
  houseNumber: '',
  streetLocality: 'Main Road',
  postOffice: 'Central Post Office',
  district: 'Kochi',
  state: 'Kerala',
  pincode: '682036',
  landmark: '',
};

test('includes complete customer, delivery, product, amount, and COD details', () => {
  const url = buildWhatsAppOrderUrl({
    whatsappNumber: '+91 83018 48407',
    customer: shippingAddress,
    shippingAddress,
    items: [{ name: 'Chicken Pickle', weight: '250g', price: 190, quantity: 2 }],
    shippingCharge: 79,
    totalAmount: 459,
    paymentMethod: 'cod',
  });
  const message = new URL(url).searchParams.get('text');

  assert.equal(new URL(url).pathname, '/918301848407');
  assert.match(message, /Customer Name: Customer Name/);
  assert.match(message, /Phone Number: 9845011223/);
  assert.match(message, /PIN Code: 682036/);
  assert.match(message, /Chicken Pickle — 250g/);
  assert.match(message, /Product Price: ₹190 per jar/);
  assert.match(message, /Shipping Charge: ₹79/);
  assert.match(message, /Total Amount: ₹459/);
  assert.match(message, /Payment Method: Cash on Delivery/);
  assert.match(message, /DTDC/);
});

test('labels UPI as payment pending and does not request payment on the site', () => {
  const message = buildWhatsAppOrderMessage({
    customer: shippingAddress,
    shippingAddress,
    items: [{ name: 'Toona Fish Pickle', weight: '500g', price: 520, quantity: 1 }],
    shippingCharge: 0,
    totalAmount: 520,
    paymentMethod: 'upi',
  });

  assert.match(message, /Payment Method: UPI – Payment Pending/);
  assert.match(message, /No payment is collected on this website/);
  assert.match(message, /UPI ID or QR code through WhatsApp/);
});

test('builds WhatsApp messages with every configured product and weight price', () => {
  for (const [name, variants] of Object.entries(PRODUCT_VARIANTS)) {
    for (const variant of variants) {
      const message = buildWhatsAppOrderMessage({
        customer: shippingAddress,
        shippingAddress,
        items: [{ name, ...variant, quantity: 1 }],
        shippingCharge: 0,
        totalAmount: variant.price,
        paymentMethod: 'cod',
      });

      assert.match(message, new RegExp(`${name} — ${variant.weight}`));
      assert.match(message, new RegExp(`Product Price: ₹${variant.price} per jar`));
      assert.match(message, new RegExp(`Total Amount: ₹${variant.price}`));
    }
  }
});

test('rejects invalid WhatsApp numbers, payment methods, and incomplete cart items', () => {
  assert.throws(
    () => buildWhatsAppOrderUrl({ whatsappNumber: '', customer: {}, shippingAddress, items: [] }),
    /WhatsApp number/
  );
  assert.throws(
    () =>
      buildWhatsAppOrderMessage({
        customer: shippingAddress,
        shippingAddress,
        items: [{ name: 'Beef Pickle', weight: '250g', price: 270, quantity: 1 }],
        shippingCharge: 0,
        totalAmount: 270,
        paymentMethod: 'razorpay',
      }),
    /valid payment method/
  );
});
