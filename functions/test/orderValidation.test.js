import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createOrderPlan,
  createOrderRequestHash,
  OrderValidationError,
} from '../src/orderValidation.js';

const baseInput = {
  requestId: 'aa5b0422-5ceb-48d0-985d-88ca5f9a23db',
  customerEmail: 'customer@example.com',
  expectedSubtotal: 1098,
  expectedShippingCharge: 0,
  expectedTotalAmount: 1098,
  items: [{ productId: 'beef-pickle', weight: '250g', quantity: 2 }],
  shippingAddress: {
    fullName: 'Customer Name',
    phone: '9845011223',
    houseBuilding: 'House',
    houseNumber: '',
    streetLocality: 'Main Road',
    postOffice: 'Post Office',
    district: 'Kochi',
    state: 'Kerala',
    pincode: '682036',
    landmark: '',
  },
};

const products = {
  'beef-pickle': {
    name: 'Beef Pickle',
    category: 'Beef Pickle',
    published: true,
    available: true,
    primaryImage: '/beef.jpg',
    weights: [
      { weight: '250g', price: 549, stock: 5 },
      { weight: '500g', price: 999, stock: 1 },
    ],
  },
};

test('calculates authoritative item prices, shipping, totals, and stock updates', () => {
  const plan = createOrderPlan(
    {
      ...baseInput,
      expectedShippingCharge: 10,
      expectedTotalAmount: 1108,
    },
    products,
    {
      shippingCharge: 79,
      freeShippingThreshold: 999,
      codFee: 10,
      codEnabled: true,
    }
  );

  assert.equal(plan.subtotal, 1098);
  assert.equal(plan.shippingCharge, 10);
  assert.equal(plan.totalAmount, 1108);
  assert.equal(plan.items[0].price, 549);
  assert.equal(plan.items[0].image, '/beef.jpg');
  assert.equal(plan.stockUpdates.get('beef-pickle').weights[0].stock, 3);
});

test('rejects client-supplied prices instead of trusting cart totals', () => {
  assert.throws(
    () =>
      createOrderPlan(
        { ...baseInput, items: [{ ...baseInput.items[0], price: 1 }] },
        products
      ),
    OrderValidationError
  );
});

test('rejects stale displayed prices and totals before creating an order', () => {
  assert.throws(
    () =>
      createOrderPlan(
        { ...baseInput, expectedSubtotal: 1, expectedTotalAmount: 1 },
        products
      ),
    /prices or delivery charges changed/
  );
});

test('rejects unpublished products and quantities above current stock', () => {
  assert.throws(
    () =>
      createOrderPlan(
        baseInput,
        { ...products, 'beef-pickle': { ...products['beef-pickle'], published: false } }
      ),
    /no longer available/
  );
  assert.throws(
    () =>
      createOrderPlan(
        { ...baseInput, items: [{ ...baseInput.items[0], quantity: 6 }] },
        products
      ),
    /Only 5 unit/
  );
});

test('rejects products outside the Beef, Chicken, and Toona Fish Pickle catalog', () => {
  assert.throws(
    () =>
      createOrderPlan(baseInput, {
        ...products,
        'beef-pickle': { ...products['beef-pickle'], name: 'Malabar Heritage Beef Pickle' },
      }),
    /not part of the current catalog/
  );
  assert.throws(
    () =>
      createOrderPlan(baseInput, {
        ...products,
        'beef-pickle': { ...products['beef-pickle'], category: 'Chicken Pickle' },
      }),
    /not part of the current catalog/
  );
});

test('merges duplicate product variants before checking stock', () => {
  assert.throws(
    () =>
      createOrderPlan(
        {
          ...baseInput,
          items: [
            { ...baseInput.items[0], quantity: 3 },
            { ...baseInput.items[0], quantity: 3 },
          ],
        },
        products
      ),
    /Only 5 unit/
  );
});

test('rejects invalid addresses and disabled COD', () => {
  assert.throws(
    () =>
      createOrderPlan(
        {
          ...baseInput,
          shippingAddress: { ...baseInput.shippingAddress, pincode: '000000' },
        },
        products
      ),
    /PIN code/
  );
  assert.throws(
    () => createOrderPlan(baseInput, products, { codEnabled: false }),
    /Cash on Delivery is currently disabled/
  );
});

test('creates a stable idempotency hash from validated order details', () => {
  assert.equal(createOrderRequestHash(baseInput), createOrderRequestHash(baseInput));
  assert.notEqual(
    createOrderRequestHash(baseInput),
    createOrderRequestHash({
      ...baseInput,
      items: [{ ...baseInput.items[0], quantity: 1 }],
    })
  );
});
